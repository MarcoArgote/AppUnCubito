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
  const [errorDetails, setErrorDetails] = useState('');
  const speechRecognitionRef = useRef<SpeechRecognition | null>(null);
  const { toast } = useToast();

  const entryTypeSpanish = entryType === 'trip' ? 'viaje' : 'gasto';

  useEffect(() => {
    if (!SpeechRecognition) {
      toast({ title: 'Navegador no compatible', description: 'El reconocimiento de voz no es compatible con este navegador.', variant: 'destructive' });
      return;
    }

    // Initialize SpeechRecognition
    const recognition = new SpeechRecognition();
    recognition.lang = 'es-ES';
    recognition.continuous = true;
    recognition.interimResults = true;
    
    recognition.onresult = (event) => {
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

    recognition.onerror = (event) => {
        let description = 'No se pudo procesar el audio.';
        switch (event.error) {
            case 'no-speech':
                description = 'No se detectó voz. Por favor, hable más claro.';
                break;
            case 'audio-capture':
                description = 'No se pudo acceder al micrófono. Verifique los permisos.';
                break;
            case 'not-allowed':
                description = 'Permiso para usar el micrófono denegado.';
                break;
            case 'network':
                description = 'Error de red. Verifique su conexión a internet.';
                break;
        }
        console.error('Speech recognition error:', event.error);
        setErrorDetails(description);
        setStatus('error');
        toast({ title: 'Error de Reconocimiento', description: description, variant: 'destructive' });
    }

    speechRecognitionRef.current = recognition;

    // Clean up on unmount
    return () => {
      speechRecognitionRef.current?.stop();
    };
  }, [toast]);

  const startRecording = () => {
    if (speechRecognitionRef.current) {
        setStatus('recording');
        setTranscript('');
        setErrorDetails('');
        speechRecognitionRef.current.start();
    } else {
        setErrorDetails('No se pudo inicializar el reconocimiento de voz.');
        setStatus('error');
        toast({ title: 'Error de Micrófono', description: 'No se pudo inicializar el reconocimiento de voz.', variant: 'destructive' });
    }
  };

  const stopRecording = () => {
    if (speechRecognitionRef.current) {
        speechRecognitionRef.current.stop();
        setStatus('processing');
        // The final transcript will be processed by the onresult handler
        // We add a small delay to ensure the final result is captured
        setTimeout(() => {
            processText(transcript);
        }, 500);
    }
  };
  
  const processText = async (text: string) => {
    if (!text.trim()) {
        const description = 'No se detectó voz. Por favor, intente grabar de nuevo.';
        setErrorDetails(description);
        setStatus('error');
        toast({ title: 'No se detectó voz', description: description, variant: 'destructive'});
        return;
    }
    
    try {
      let result;
      if (entryType === 'trip') {
        result = await voiceEntryForTripDetails({ voiceNote: text });
      } else { // expense
        result = await voiceEntryExpenseDetails({ voiceNote: text });
      }
      onDataExtracted(result);
      setStatus('success');
      setTimeout(() => setIsOpen(false), 1500);
    } catch (e) {
      console.error('AI processing error:', e);
      setErrorDetails('No se pudieron extraer los detalles. Inténtelo de nuevo.');
      setStatus('error');
    }
  };

  const resetState = () => {
    setStatus('idle');
    setTranscript('');
    setErrorDetails('');
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      if (status === 'recording') {
        speechRecognitionRef.current?.stop();
      }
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
            <p className="text-sm text-center p-2 bg-muted rounded-md min-h-[50px] w-full">{transcript}</p>
          </div>
        );
      case 'processing':
        return (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-20 w-20 animate-spin text-primary" />
            <p className="text-muted-foreground">Procesando su nota de voz...</p>
             <p className="text-sm text-center p-2 bg-muted rounded-md min-h-[50px] w-full">{transcript}</p>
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
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertTriangle className="h-20 w-20 text-destructive" />
            <p className="text-muted-foreground">{errorDetails || 'Algo salió mal. Por favor, inténtelo de nuevo.'}</p>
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
          {status === 'error' && <Button onClick={startRecording} className="w-full" variant="outline">Intentar de Nuevo</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
