'use client';

import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, useGSAP);
  gsap.defaults({ ease: 'expo.out', duration: 0.8 });
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, Flip, ScrollTrigger, SplitText, useGSAP };
