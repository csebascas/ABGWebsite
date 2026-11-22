'use client';

import { use, useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import './checkin.css';

type CheckIn = {
  eventTitle: string;
  eventDate?: string;
  eventLocation?: string;
  alreadyCheckedIn?: boolean;
  checkedInAt?: number;
};

export default function SelfCheckInPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const search = useSearchParams();
  const code = search.get('code');
  const attendee = search.get('attendee');
  const { data: session, status } = useSession();
  const [event, setEvent] = useState<CheckIn | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [cameraStep, setCameraStep] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [photo, setPhoto] = useState('');
  const [saving, setSaving] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const endpoint = '/api/events/' + encodeURIComponent(slug) + '/checkin';

  useEffect(() => {
    if (status === 'loading') return;
    const controller = new AbortController();
    const query = new URLSearchParams();
    if (code) query.set('checkInCode', code);
    if (attendee) query.set('attendeeId', attendee);
    setLoading(true);
    setEvent(null);
    setError('');
    async function load() {
      try {
        const response = await fetch(endpoint + '?' + query, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to verify this event.');
        setEvent(data);
      } catch (e) {
        if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Unable to verify this event.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [endpoint, code, attendee, status, session?.user?.email]);

  useEffect(() => {
    if (video.current) video.current.srcObject = stream;
    return () => stream?.getTracks().forEach(track => track.stop());
  }, [stream]);

  async function startCamera() {
    setCameraStep(true);
    setPhoto('');
    setError('');
    try {
      setStream(await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640 }, audio: false }));
    } catch {
      setError('Camera unavailable. Choose a photo or try the camera again.');
    }
  }

  function capture() {
    if (!video.current?.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.current.videoWidth;
    canvas.height = video.current.videoHeight;
    canvas.getContext('2d')?.drawImage(video.current, 0, 0);
    setPhoto(canvas.toDataURL('image/jpeg', 0.8));
    setStream(null);
  }

  async function choosePhoto(file?: File) {
    if (!file) return;
    try {
      if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024) throw Error();
      const image = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 960 / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
      image.close();
      setPhoto(canvas.toDataURL('image/jpeg', 0.82));
      setStream(null);
      setError('');
    } catch {
      setError('Choose a JPG or PNG under 5 MB.');
    }
  }

  async function checkIn() {
    setSaving(true);
    setError('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkInCode: code, attendeeId: attendee, photo }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Check-in failed.');
      setEvent(previous => previous && { ...previous, alreadyCheckedIn: true, checkedInAt: data.checkedInAt });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Check-in failed.');
    } finally {
      setSaving(false);
    }
  }

  const title = loading ? 'Verifying event…' : !event ? 'Unable to verify event' : event.alreadyCheckedIn ? 'You’re checked in' :
    !session ? 'Sign in to check in' : cameraStep ? 'A quick check-in photo' : 'Is this the right event?';
  const callback = '/events/' + encodeURIComponent(slug) + '/checkin?' + search;
  return <main className="event-checkin"><div>
    <Link href="/events">← Back to events</Link>
    <h1>{title}</h1>
    {event && <section className="event-checkin-card">
      <h2>{event.eventTitle}</h2>
      {event.eventDate && <p>{new Date(event.eventDate).toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'long', timeStyle: 'short' })} ET</p>}
      {event.eventLocation && <p>{event.eventLocation}</p>}
      {session && <p>{session.user?.name || session.user?.email}</p>}
    </section>}
    {error && <p role="alert">{error}</p>}
    {event && (event.alreadyCheckedIn ? <>
      {event.checkedInAt && <p>Checked in at {new Date(event.checkedInAt).toLocaleTimeString()}</p>}
      <Link className="action" href={'/events/' + encodeURIComponent(slug)}>Back to the event</Link>
    </> : !session ? <>
      <p>Use your University of Michigan account.</p>
      <Link className="action" href={'/auth/signin?callbackUrl=' + encodeURIComponent(callback)}>Sign in to check in</Link>
    </> : cameraStep ? <>
      {stream && <video ref={video} autoPlay playsInline muted />}
      {photo && <img src={photo} alt="Your check-in photo" />}
      {stream && <button onClick={capture}>Take photo</button>}
      {photo && <button disabled={saving} onClick={checkIn}>{saving ? 'Checking in…' : 'Use this photo and check in'}</button>}
      {!stream && <button disabled={saving} onClick={startCamera}>{photo ? 'Retake' : 'Try the camera again'}</button>}
      <label>Choose a photo instead <input type="file" accept="image/jpeg,image/png" disabled={saving} onChange={e => choosePhoto(e.target.files?.[0])} /></label>
    </> : <button onClick={startCamera}>Check me in</button>)}
  </div></main>;
}
