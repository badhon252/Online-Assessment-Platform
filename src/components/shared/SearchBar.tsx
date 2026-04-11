"use client";

import { Input } from "@/components/ui/input";
import Image from "next/image";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({
  value,
  onChange,
  placeholder = "Search by exam title",
}: SearchBarProps) {
  return (
    <div
      className="relative flex w-[621px] items-center justify-between rounded-lg p-px"
      style={{
        background:
          "linear-gradient(90.22deg, #A086F7 0.84%, #ECDBFF 15.72%, #BAA9F2 74.13%, #B199FF 100%)",
        boxShadow: "2px 2px 6px 0px #497BF13D",
      }}
    >
      <Input
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full rounded-lg border-0 bg-white px-3 py-2 pr-12"
      />
      <button className="absolute right-px top-px flex h-[calc(100%-2px)] w-12 items-center justify-center rounded-r-[7px] text-primary-foreground">
        <Image
          src="/images/ai-search.svg"
          fill
          alt="search icon"
          className="p-1"
        />
      </button>
    </div>
  );
}
