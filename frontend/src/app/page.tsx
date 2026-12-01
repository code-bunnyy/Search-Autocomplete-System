import Image from "next/image";
import RequestsLogSections from "@/components/RequestsLogSections";
import HeroSectionTitle from "@/components/HeroSectionTitle";
import AutocompleteSection from "@/components/AutocompleteSection";
import HeroSection from "@/components/HeroSection";

export default function Home() {
    return (
        <div className="h-screen w-full grid grid-cols-20
                        bg-linear-to-b dark:from-[#1e2319] dark:to-[#10130D]">
            <div className="col-start-1 col-end-14">
                <HeroSection />
            </div>

            <div className="col-start-14 col-end-21">
                <RequestsLogSections />
            </div>
        </div>
    );
}
