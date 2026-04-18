import { notFound } from "next/navigation";
import { findType } from "@/lib/patchTypes";
import { WizardClient } from "./WizardClient";

export default function QuotePage({ params }: { params: { type: string } }) {
  const meta = findType(params.type);
  if (!meta) notFound();
  return <WizardClient meta={meta!} />;
}
