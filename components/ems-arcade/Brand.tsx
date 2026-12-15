import Image from "next/image";

export default function Brand() {
  return (
    <Image
      alt="Millstadt EMS"
      src="/images/millstadt-ems/logo.png"
      priority
      unoptimized
      draggable={false}
      width={68}
      height={68}
      style={{ objectFit: "contain", width: "100%", height: "100%" }}
    />
  );
}
