"use client";
import { useEffect, useRef } from "react";

type Props = { lat: number; lng: number; zoom?: number; height?: string; popupText?: string };

export default function DarkMap({ lat, lng, zoom = 15, height = "400px", popupText }: Props) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!ref.current) return;
        let map: any;

        async function init() {
            const L = (await import("leaflet")).default;
            await import("leaflet/dist/leaflet.css");

            if (!ref.current || (ref.current as any)._leaflet_id) return;

            delete (L.Icon.Default.prototype as any)._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
                iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
                shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
            });

            map = L.map(ref.current, {
                center: [lat, lng],
                zoom,
                zoomControl: true,
                scrollWheelZoom: false,
                attributionControl: true,
            });

            L.tileLayer(
                "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
                {
                    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
                    subdomains: "abcd",
                    maxZoom: 20,
                }
            ).addTo(map);

            const marker = L.marker([lat, lng]).addTo(map);
            if (popupText) marker.bindPopup(popupText).openPopup();
        }

        init().catch(console.error);

        return () => {
            map?.remove();
        };
    }, [lat, lng, zoom, popupText]);

    return <div ref={ref} style={{ width: "100%", height }} />;
}
