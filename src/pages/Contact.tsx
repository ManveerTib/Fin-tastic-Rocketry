import { useState, type FormEvent } from 'react';
import { PageHero, Label, ExternalLink } from '../components/ui/Ui';
import { SITE } from '../data/site';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function Contact() {
  const { email, formEndpoint, availabilityNote } = SITE.contact;
  const [status, setStatus] = useState<Status>('idle');
  const hasEndpoint = Boolean(formEndpoint);
  const hasEmail = Boolean(email);
  const canSubmit = hasEndpoint || hasEmail;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (data.website) return; // honeypot
    if (hasEndpoint) {
      setStatus('sending');
      try {
        const res = await fetch(formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: data.name, email: data.email, topic: data.topic, message: data.message }),
        });
        if (!res.ok) throw new Error(String(res.status));
        setStatus('sent');
        form.reset();
      } catch {
        setStatus('error');
      }
    } else if (hasEmail) {
      const body = `${data.message}\n\n— ${data.name} (${data.email})`;
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(`[${data.topic}] Message from ${data.name}`)}&body=${encodeURIComponent(body)}`;
      setStatus('sent');
    }
  }

  return (
    <>
      <PageHero index="01" label="CONTACT / TEAM / 2027" lines={[{ text: 'Get in' }, { text: 'touch.', outline: true }]}>
        <p className="lede">Sponsors, mentors, fellow teams and curious students — we would like to hear from you.</p>
      </PageHero>
      <section className="band band--rule" aria-labelledby="contact-h">
        <div className="shell split">
          <div className="split__a">
            <Label index="02">REACH THE TEAM</Label>
            <h2 id="contact-h" className="h-section">Tell us what you have in mind.</h2>
            {hasEmail && <p className="muted contact__direct">Email: <a className="underline-link" href={`mailto:${email}`}>{email}</a></p>}
            {SITE.socials.length > 0 && (
              <ul className="linklist" role="list">
                {SITE.socials.map((s) => <li key={s.url}><ExternalLink href={s.url}>{s.label}</ExternalLink></li>)}
              </ul>
            )}
          </div>
          <div className="split__b">
            {!canSubmit && (
              <p className="notice" role="note">
                <span className="eyebrow eyebrow--accent">NOT YET AVAILABLE</span>
                {availabilityNote} The form below is disabled so that no message is lost.
              </p>
            )}
            <form className="form" onSubmit={onSubmit} aria-describedby="form-status" noValidate={false}>
              <fieldset disabled={!canSubmit || status === 'sending'}>
                <legend className="sr-only">Contact form</legend>
                <div className="field">
                  <label htmlFor="c-name">Name</label>
                  <input id="c-name" name="name" type="text" autoComplete="name" required />
                </div>
                <div className="field">
                  <label htmlFor="c-email">Email</label>
                  <input id="c-email" name="email" type="email" autoComplete="email" required />
                </div>
                <div className="field">
                  <label htmlFor="c-topic">Topic</label>
                  <select id="c-topic" name="topic" defaultValue="General">
                    {['General', 'Sponsorship', 'Mentorship', 'Media', 'Other teams'].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="c-msg">Message</label>
                  <textarea id="c-msg" name="message" rows={6} required />
                </div>
                <div className="hp" aria-hidden="true">
                  <label>Leave blank <input name="website" tabIndex={-1} autoComplete="off" /></label>
                </div>
                <button type="submit" className="chip chip--solid chip--lg">{status === 'sending' ? 'SENDING…' : hasEndpoint ? 'SEND MESSAGE' : 'OPEN IN EMAIL APP'}</button>
              </fieldset>
              <p id="form-status" role="status" aria-live="polite" className="form__status">
                {status === 'sent' && (hasEndpoint ? 'Thank you — your message was sent.' : 'Your email app should have opened with the message ready to send.')}
                {status === 'error' && 'Sorry, the message could not be sent. Please try again later.'}
              </p>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
