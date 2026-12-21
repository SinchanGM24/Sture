"use client";
import { useState } from "react";
const links = [["The places", "#places"], ["Our story", "#story"], ["Field notes", "#journal"]];
export default function Navigation() {
 const [open,setOpen]=useState(false);
 return <header className="nav"><a href="#top" className="brand" aria-label="STURE home">STURE</a><nav className={open ? "navlinks open" : "navlinks"} aria-label="Main navigation">{links.map(([label,href])=><a key={href} href={href} onClick={()=>setOpen(false)}>{label}</a>)}<a className="mobile-discover" href="#places" onClick={()=>setOpen(false)}>Start exploring ↗</a></nav><a className="nav-cta" href="#places">Start exploring <span>↗</span></a><button className="menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={()=>setOpen(!open)}>{open ? "Close" : "Menu"}<span>{open ? "×" : "+"}</span></button></header>
}

