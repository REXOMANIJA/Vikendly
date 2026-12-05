'use client';

import dynamic from 'next/dynamic';

/** The map library needs the browser, so the map loads after the page (sand box meanwhile) */
const GuideMapLazy = dynamic(() => import('@/components/places/GuideMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-sand" />,
});

export default GuideMapLazy;
