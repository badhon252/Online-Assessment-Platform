import { Phone, Mail } from "lucide-react";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="mt-auto border-t bg-[#2d2d3a] text-white">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-6">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-300">Powered by</span>
          <Image
            src="/logo.svg"
            alt="Logo"
            width={100}
            height={28}
            className="h-6 w-auto brightness-0 invert"
          />
        </div>
        <div className="flex items-center gap-6 text-sm text-gray-300">
          <span>Helpline</span>
          <span className="flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5" />
            +88 011020202505
          </span>
          <span className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5" />
            support@akij.work
          </span>
        </div>
      </div>
    </footer>
  );
}
