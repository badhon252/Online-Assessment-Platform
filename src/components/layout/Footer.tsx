import Image from "next/image";
import { Phone, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t bg-footer-bg text-white">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between px-6">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-white text-xl font-normal">Powered by</span>
          <Image
            src="/images/logo.svg"
            alt="Logo"
            width={100}
            height={28}
            className="h-6 w-auto brightness-0 invert"
          />
        </div>
        <div className="flex items-center gap-4 text-base text-white">
          <span className="font-medium">Helpline</span>
          <span className="flex items-center gap-1">
            <Phone className="h-6 w-6" />
            +88 011020202505
          </span>
          <span className="flex items-center gap-1.5">
            <Mail className="h-6 w-6" />
            support@akij.work
          </span>
        </div>
      </div>
    </footer>
  );
}
