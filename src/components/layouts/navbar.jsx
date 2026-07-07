'use client'
import { FloatingNav } from "../ui/floating-navbar";

export default function Navbar(){
    const navItems = [
        {
            name: "Beranda",
            link: "/",
            underlineColor: "decoration-blue-500" // Garis bawah warna biru
        },
        {
            name: "Proyek",
            link: "/projects",
            underlineColor: "decoration-emerald-500" // Garis bawah warna hijau
        },
        {
            name: "Tentang",
            link: "/about",
            underlineColor: "decoration-rose-500" // Garis bawah warna merah
        }
    ];

    return (
        <>
            <FloatingNav navItems={navItems} />
        </>
    )
}