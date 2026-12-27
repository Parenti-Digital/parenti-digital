import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { signContract } from "@/lib/contract-fns";
import { BRAND } from "@/lib/services-data";

export default function SignForm({ token, version, hasFullTerms, onDone }) {
  const sign = useServerFn(signContract);
  const [name, setName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [signing, setSigning] = useState(false);
  const [message, setMessage] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setSigning(true);
    setMessage("");
    try {
      const result = await sign({ data: { token, version, name: name.trim(), agreed } });
      if (!result.signed) {
        setAgreed(false);
        setMessage("This contract changed after you opened it. Please read the current version above.");
      }
      await onDone();
    } catch {
      setMessage(`Your signature could not be saved. Try again, or write to ${BRAND.email}.`);
    } finally {
      setSigning(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-10 border border-border bg-card p-6">
      <h2 className="font-display text-xl font-bold">Sign this contract</h2>
      <label className="mt-5 block">
        <span className="mb-1.5 block text-sm text-muted-foreground">Type your full name</span>
        <input
          required
          minLength={2}
          maxLength={150}
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="h-14 w-full border border-input bg-background px-4 font-serif text-2xl italic focus:border-primary focus:outline-none"
        />
      </label>
      <label className="mt-5 flex items-start gap-3 text-[15px]">
        <input
          type="checkbox"
          required
          checked={agreed}
          onChange={(event) => setAgreed(event.target.checked)}
          className="mt-1 h-5 w-5 shrink-0 accent-primary"
        />
        <span>
          I have read this contract{hasFullTerms ? ", including the full terms and limits on liability" : ""}, I
          agree to its terms, and I agree that typing my name is my electronic signature.
        </span>
      </label>
      <Button type="submit" disabled={signing} className="mt-6 h-12 w-full text-base font-bold">
        {signing ? "Signing..." : "Sign contract"}
      </Button>
      {message ? (
        <p role="alert" className="mt-4 text-sm text-primary">
          {message}
        </p>
      ) : null}
    </form>
  );
}