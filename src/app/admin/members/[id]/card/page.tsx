import QRCode from "qrcode";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function AdminMemberCard({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const member = await prisma.user.findUnique({ where: { id }, include: { membership: true } });
  if (!member) notFound();
  const code = member.membershipCode || member.phone;
  const qr = await QRCode.toDataURL(`SMARTFIT:${code}`, { margin: 1, width: 280 });
  return (
    <article className="card mx-auto max-w-md p-5">
      <p className="text-sm text-gold">SMARTFIT AI · La Gym</p>
      <h1 className="text-3xl font-extrabold">{member.name}</h1>
      <p>{code}</p>
      <p className="text-mute">{member.membership?.status}</p>
      <img src={qr} alt="Membership QR" className="mx-auto mt-4 w-56 rounded-2xl bg-white p-2" />
    </article>
  );
}
