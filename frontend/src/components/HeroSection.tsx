import React from 'react';
import HeroSectionTitle from './HeroSectionTitle';
import AutocompleteSection from './AutocompleteSection';
import RequestLogChartSection from './RequestLogChartSection';

export default function HeroSection() {
    return (
        <div className='h-screen p-13 overflow-y-auto scrollbar-none [&::-webkit-scrollbar]:hidden'>
            <HeroSectionTitle />
            <AutocompleteSection />
            <RequestLogChartSection />
        </div>
    )
}
