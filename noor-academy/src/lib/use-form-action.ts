"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import type { FormState } from "@/app/[lang]/(auth)/actions";

/**
 * useActionState without React's automatic form reset: on a validation error
 * the visitor keeps everything they typed (including controlled fields such as
 * the detected time zone). Successful actions redirect, so no reset is needed.
 */
export function useFormAction(action: (state: FormState, payload: FormData) => Promise<FormState>) {
  const [state, dispatch, pending] = useActionState<FormState, FormData>(action, {});
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  };
  return { state, pending, onSubmit };
}
