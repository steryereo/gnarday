import { PropsWithChildren } from "react";

type Props = {
  title: string;
  message: string;
};

export default function ErrorScreen({
  title,
  message,
  children,
}: PropsWithChildren<Props>) {
  return (
    <main className="flex flex-col flex-1 items-center justify-center gap-6 text-center">
      <h1 className="text-4xl font-bold uppercase leading-snug">{title}</h1>
      <p className="text-lg">{message}</p>
      <div className="flex gap-4">{children}</div>
    </main>
  );
}
