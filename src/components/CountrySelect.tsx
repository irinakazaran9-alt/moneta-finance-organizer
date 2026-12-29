"use client";
import { useRouter, useSearchParams } from "next/navigation";

export default function CountrySelect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams);
    params.set("country", e.target.value);
    router.push(`?${params.toString()}`);
  };

  return (
    <select 
      className="bg-[#234231] p-2 rounded text-white" 
      onChange={handleChange}
      defaultValue={searchParams.get("country") || "Украина"}
    >
      <option>Украина</option>
      <option>Россия</option>
      <option>Казахстан</option>
      <option>Узбекистан</option>
      <option>Беларусь</option>
    </select>
  );
}