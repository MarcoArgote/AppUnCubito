'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Mic, Loader2, StopCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { voiceEntryForTripDetails } from '@/ai/flows/voice-entry-trip-details';
import { voiceEntryExpenseDetails } from '@/ai/flows/voice-entry-expense-details';
import { useToast } from '@/hooks/use-toast';

type Status = 'idle' | 'recording' | 'processing' | 'success' | 'error';
type EntryType = 'trip' | 'expense';

interface VoiceEntryModalProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  entryType: EntryType;
  onDataExtracted: (data: any) => void;
}

// Check for SpeechRecognition API
const SpeechRecognition =
  (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition));


export function VoiceEntryModal({ isOpen, setIsOpen, entryType, onDataExtracted }: VoiceEntryModalProps) {
  const [status, setStatus] = useState<Status>('idle');
  const [transcript, setTranscript] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const speechRecognitionRef = useRef<SpeechRecognition | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  const entryTypeSpanish = entryType === 'trip' ? 'viaje' : 'gasto';

  useEffect(() => {
    // Clean up on unmount
    return () => {
      mediaRecorderRef.current?.stop();
      speechRecognitionRef.current?.stop();
    };
  }, []);

  const startRecording = async () => {
    setStatus('recording');
    setTranscript('');
    audioChunksRef.current = [];
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (entryType === 'trip') {
        mediaRecorderRef.current = new MediaRecorder(stream);
        mediaRecorderRef.current.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };
        mediaRecorderRef.current.onstop = processAudio;
        mediaRecorderRef.current.start();
      } else { // expense
        if (!SpeechRecognition) {
          toast({ title: 'Navegador no compatible', description: 'El reconocimiento de voz no es compatible con este navegador.', variant: 'destructive' });
          setStatus('error');
          return;
        }
        speechRecognitionRef.current = new SpeechRecognition();
        speechRecognitionRef.current.lang = 'es-ES';
        speechRecognitionRef.current.continuous = true;
        speechRecognitionRef.current.interimResults = true;
        
        speechRecognitionRef.current.onresult = (event) => {
          let interim = '';
          let final = '';
          for (let i = 0; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              final += event.results[i][0].transcript;
            } else {
              interim += event.results[i][0].transcript;
            }
          }
          setTranscript(final + interim);
        };
        speechRecognitionRef.current.start();
      }
    } catch (err) {
      console.error('Error accessing microphone:', err);
      toast({ title: 'Error de Micrófono', description: 'No se pudo acceder al micrófono.', variant: 'destructive' });
      setStatus('error');
    }
  };

  const stopRecording = () => {
    if (entryType === 'trip') {
      mediaRecorderRef.current?.stop();
    } else {
      speechRecognitionRef.current?.stop();
      setStatus('processing');
      processText(transcript);
    }
  };

  const processAudio = async () => {
    setStatus('processing');
    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
    const reader = new FileReader();
    reader.readAsDataURL(audioBlob);
    reader.onloadend = async () => {
      const base64Audio = reader.result as string;
      try {
        const result = await voiceEntryForTripDetails({ voiceNote: base64Audio });
        onDataExtracted(result);
        setStatus('success');
        setTimeout(() => setIsOpen(false), 1500);
      } catch (e) {
        console.error('AI processing error:', e);
        setStatus('error');
      }
    };
  };

  const processText = async (text: string) => {
    if (!text) {
        setStatus('error');
        toast({ title: 'No se detectó voz', description: 'Por favor, intente grabar de nuevo.', variant: 'destructive'});
        return;
    }
    try {
      const result = await voiceEntryExpenseDetails({ voiceNote: text });
      onDataExtracted(result);
      setStatus('success');
      setTimeout(() => setIsOpen(false), 1500);
    } catch (e) {
      console.error('AI processing error:', e);
      setStatus('error');
    }
  };

  const resetState = () => {
    setStatus('idle');
    setTranscript('');
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      resetState();
    }
    setIsOpen(open);
  }

  const renderContent = () => {
    switch (status) {
      case 'recording':
        return (
          <div className="flex flex-col items-center gap-4">
            <div className="relative h-20 w-20">
              <div className="absolute inset-0 animate-ping rounded-full bg-accent opacity-75"></div>
              <Mic className="relative h-20 w-20 text-accent" />
            </div>
            <p className="text-muted-foreground">Grabando... Diga los detalles de su {entryTypeSpanish}.</p>
            {entryType === 'expense' && <p className="text-sm text-center p-2 bg-muted rounded-md">{transcript}</p>}
          </div>
        );
      case 'processing':
        return (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-20 w-20 animate-spin text-primary" />
            <p className="text-muted-foreground">Procesando su nota de voz...</p>
          </div>
        );
      case 'success':
        return (
          <div className="flex flex-col items-center gap-4">
            <CheckCircle className="h-20 w-20 text-green-500" />
            <p className="text-muted-foreground">¡Datos extraídos con éxito!</p>
          </div>
        );
      case 'error':
        return (
          <div className="flex flex-col items-center gap-4">
            <AlertTriangle className="h-20 w-20 text-destructive" />
            <p className="text-muted-foreground">Algo salió mal. Por favor, inténtelo de nuevo.</p>
          </div>
        );
      case 'idle':
      default:
        return (
          <div className="flex flex-col items-center gap-4">
            <Mic className="h-20 w-20 text-muted-foreground" />
            <p className="text-muted-foreground">Presione el botón para comenzar a grabar.</p>
          </div>
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Entrada de Voz</DialogTitle>
          <DialogDescription>
            Registre los detalles de su {entryTypeSpanish} con manos libres.
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-h-[200px] items-center justify-center py-8">
            {renderContent()}
        </div>
        <DialogFooter>
          {status === 'idle' && <Button onClick={startRecording} className="w-full bg-accent hover:bg-accent/90">Iniciar Grabación</Button>}
          {status === 'recording' && <Button onClick={stopRecording} className="w-full" variant="destructive"><StopCircle className="mr-2"/>Detener Grabación</Button>}
          {status === 'error' && <Button onClick={resetState} className="w-full" variant="outline">Intentar de Nuevo</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
