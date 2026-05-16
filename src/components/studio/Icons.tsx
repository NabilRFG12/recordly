interface IconProps {
	name: string;
	size?: number;
	color?: string;
}

export function Icon({ name, size = 14, color }: IconProps) {
	const s = size;
	const c = color ?? "currentColor";
	switch (name) {
		case "phone":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><rect x="4" y="1.5" width="8" height="13" rx="2" stroke={c} /><path d="M7 13h2" stroke={c} strokeLinecap="round" /></svg>;
		case "laptop":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><rect x="1.5" y="3" width="13" height="8.5" rx="1.5" stroke={c} /><path d="M0.5 11.5h15" stroke={c} strokeLinecap="round" /></svg>;
		case "tablet":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><rect x="3" y="1.5" width="10" height="13" rx="2" stroke={c} /><circle cx="8" cy="13" r="0.8" fill={c} /></svg>;
		case "camera":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><rect x="1.5" y="4" width="13" height="9" rx="1.5" stroke={c} /><circle cx="8" cy="8.5" r="2.5" stroke={c} /><path d="M6 4l1-1.5h2L10 4" stroke={c} strokeLinecap="round" /></svg>;
		case "sun":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="3" stroke={c} /><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.5 1.5M11.5 11.5L13 13M3 13l1.5-1.5M11.5 4.5L13 3" stroke={c} strokeLinecap="round" /></svg>;
		case "music":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><path d="M6 13V3l7-1.5v10" stroke={c} /><circle cx="4.5" cy="13" r="1.5" stroke={c} /><circle cx="11.5" cy="11.5" r="1.5" stroke={c} /></svg>;
		case "eye":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z" stroke={c} /><circle cx="8" cy="8" r="2" stroke={c} /></svg>;
		case "lock":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke={c} /><path d="M5 7V5a3 3 0 0 1 6 0v2" stroke={c} /></svg>;
		case "plus":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke={c} strokeLinecap="round" /></svg>;
		case "kf":
			return <svg width={s} height={s} viewBox="0 0 16 16"><rect x="5" y="5" width="6" height="6" transform="rotate(45 8 8)" fill={c} /></svg>;
		case "menu":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><circle cx="8" cy="3" r="1.2" fill={c} /><circle cx="8" cy="8" r="1.2" fill={c} /><circle cx="8" cy="13" r="1.2" fill={c} /></svg>;
		case "play":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill={c}><path d="M5 3.5v9l8-4.5z" /></svg>;
		case "pause":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill={c}><rect x="4" y="3" width="3" height="10" rx="0.5" /><rect x="9" y="3" width="3" height="10" rx="0.5" /></svg>;
		case "prev":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill={c}><path d="M4 3v10M5 8l7-4.5v9z" /></svg>;
		case "next":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill={c}><path d="M12 3v10M11 8L4 3.5v9z" /></svg>;
		case "orbit":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5" stroke={c} /><ellipse cx="8" cy="8" rx="5" ry="2" stroke={c} /></svg>;
		case "pan":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10M5 5l-2 3 2 3M11 5l2 3-2 3" stroke={c} strokeLinecap="round" strokeLinejoin="round" /></svg>;
		case "zoom":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4" stroke={c} /><path d="M10 10l3.5 3.5M5 7h4M7 5v4" stroke={c} strokeLinecap="round" /></svg>;
		case "frame":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><rect x="2.5" y="2.5" width="11" height="11" rx="1" stroke={c} /><path d="M2.5 5h11M5 2.5v11" stroke={c} opacity=".5" /></svg>;
		case "export":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><path d="M8 10V2M5 5l3-3 3 3M3 11v2.5h10V11" stroke={c} strokeLinecap="round" strokeLinejoin="round" /></svg>;
		case "share":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><circle cx="4" cy="8" r="1.8" stroke={c} /><circle cx="12" cy="4" r="1.8" stroke={c} /><circle cx="12" cy="12" r="1.8" stroke={c} /><path d="M5.5 7l5-2.5M5.5 9l5 2.5" stroke={c} /></svg>;
		case "spark":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill={c}><path d="M8 1l1.6 4.4L14 7l-4.4 1.6L8 13l-1.6-4.4L2 7l4.4-1.6z" /></svg>;
		case "gallery":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="5" height="5" rx="1" stroke={c} /><rect x="9" y="2" width="5" height="5" rx="1" stroke={c} /><rect x="2" y="9" width="5" height="5" rx="1" stroke={c} /><rect x="9" y="9" width="5" height="5" rx="1" stroke={c} /></svg>;
		case "x":
			return <svg width={s} height={s} viewBox="0 0 16 16" fill="none"><path d="M3 3l10 10M13 3L3 13" stroke={c} strokeLinecap="round" /></svg>;
		default:
			return null;
	}
}
