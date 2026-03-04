import { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";
import { SALON_TOOLS, SYSTEM_INSTRUCTION } from './constants';

export function useSalonLiveAPI() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [isInterrupted, setIsInterrupted] = useState(false);
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const audioQueue = useRef<Int16Array[]>([]);
  const isPlaying = useRef(false);

  const connect = async () => {
    if (isConnected || isConnecting) return;
    setError(null);
    setIsConnecting(true);

    try {
      // Request microphone access immediately to ensure it's within the user gesture context
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } },
          },
          systemInstruction: SYSTEM_INSTRUCTION,
          tools: SALON_TOOLS,
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            console.log("Live API connected");
            setIsConnected(true);
            setIsConnecting(false);
            setupAudioPipeline(stream);
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn?.parts) {
              for (const part of message.serverContent.modelTurn.parts) {
                if (part.inlineData?.data) {
                  const base64Audio = part.inlineData.data;
                  const binaryString = atob(base64Audio);
                  const len = binaryString.length;
                  const bytes = new Int16Array(len / 2);
                  for (let i = 0; i < len; i += 2) {
                    bytes[i / 2] = (binaryString.charCodeAt(i + 1) << 8) | binaryString.charCodeAt(i);
                  }
                  audioQueue.current.push(bytes);
                  if (!isPlaying.current) {
                    playNextInQueue();
                  }
                }
              }
            }

            if (message.serverContent?.interrupted) {
              setIsInterrupted(true);
              audioQueue.current = [];
              isPlaying.current = false;
            }

            // Handle Transcriptions
            if (message.serverContent?.modelTurn?.parts?.[0]?.text) {
              // This might be redundant if we use outputAudioTranscription
            }

            // Handle Tool Calls
            const toolCall = message.toolCall;
            if (toolCall) {
              for (const call of toolCall.functionCalls) {
                const result = await handleFunctionCall(call);
                sessionRef.current.sendToolResponse({
                  functionResponses: [{
                    name: call.name,
                    id: call.id,
                    response: result
                  }]
                });
              }
            }
          },
          onclose: () => {
            console.log("Live API disconnected");
            setIsConnected(false);
            stopAudioCapture();
          },
          onerror: (error) => {
            console.error("Live API error:", error);
            setIsConnected(false);
            setIsConnecting(false);
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (error: any) {
      console.error("Failed to connect to Live API:", error);
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError' || error.message?.includes('Permission denied')) {
        setError("Microphone permission denied. Please click the camera/mic icon in your browser's address bar to allow access, then refresh.");
      } else {
        setError(error.message || "Failed to connect to AI service");
      }
      setIsConnecting(false);
    }
  };

  const handleFunctionCall = async (call: any) => {
    console.log("Tool call:", call.name, call.args);
    try {
      switch (call.name) {
        case "get_services": {
          const res = await fetch("/api/services");
          return await res.json();
        }
        case "get_staff": {
          const res = await fetch("/api/staff");
          return await res.json();
        }
        case "get_salon_info": {
          const res = await fetch("/api/salon-info");
          return await res.json();
        }
        case "check_availability": {
          // Simple check: see if staff has booking at that time
          const res = await fetch("/api/bookings");
          const bookings = await res.json();
          const isBooked = bookings.some((b: any) => 
            b.staff_id === call.args.staff_id && b.start_time === call.args.start_time
          );
          return { available: !isBooked };
        }
        case "book_appointment": {
          const res = await fetch("/api/bookings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(call.args)
          });
          return await res.json();
        }
        default:
          return { error: "Unknown function" };
      }
    } catch (error) {
      return { error: "Failed to execute tool" };
    }
  };

  const setupAudioPipeline = async (stream: MediaStream) => {
    try {
      audioContextRef.current = new AudioContext({ sampleRate: 16000 });
      sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
      processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);

      processorRef.current.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmData = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
        }
        
        const base64Data = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
        if (sessionRef.current) {
          sessionRef.current.sendRealtimeInput({
            media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
          });
        }
      };

      sourceRef.current.connect(processorRef.current);
      processorRef.current.connect(audioContextRef.current.destination);
    } catch (error: any) {
      console.error("Error setting up audio pipeline:", error);
      setError("Failed to initialize audio processing.");
      disconnect();
    }
  };

  const stopAudioCapture = () => {
    processorRef.current?.disconnect();
    sourceRef.current?.disconnect();
    // Stop all tracks in the stream
    sourceRef.current?.mediaStream.getTracks().forEach(track => track.stop());
    audioContextRef.current?.close();
  };

  const playNextInQueue = async () => {
    if (audioQueue.current.length === 0) {
      isPlaying.current = false;
      return;
    }

    isPlaying.current = true;
    const pcmData = audioQueue.current.shift()!;
    
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext({ sampleRate: 24000 });
    }

    const floatData = new Float32Array(pcmData.length);
    for (let i = 0; i < pcmData.length; i++) {
      floatData[i] = pcmData[i] / 0x7FFF;
    }

    const buffer = audioContextRef.current.createBuffer(1, floatData.length, 24000);
    buffer.getChannelData(0).set(floatData);

    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    source.onended = () => playNextInQueue();
    source.start();
  };

  const disconnect = () => {
    sessionRef.current?.close();
    setIsConnected(false);
  };

  return { isConnected, isConnecting, error, connect, disconnect };
}
