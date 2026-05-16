import { useRef } from "react";
import { keyframeStore } from "@/engine/claudeBridge";

export type TimelineStyle = "ae" | "screenstudio" | "novel";

interface TimelineProps {
	position: number;
	duration: number;
	isPlaying: boolean;
	onSeek: (t: number) => void;
	style: TimelineStyle;
}

export function Timeline({ position, duration, isPlaying, onSeek, style }: TimelineProps) {
	if (style === "screenstudio") return <ScreenStudioTimeline position={position} duration={duration} onSeek={onSeek} />;
	if (style === "novel") return <NovelTimeline position={position} duration={duration} onSeek={onSeek} />;
	return <AETimeline position={position} duration={duration} isPlaying={isPlaying} onSeek={onSeek} />;
}

// ─── AE-style timeline ─────────────────────────────────────────────────────
function AETimeline({ position, duration, onSeek }: Omit<TimelineProps, "style">) {
	const gridRef = useRef<HTMLDivElement>(null);

	function onScrubStart(e: React.PointerEvent) {
		scrub(e);
		const move = (ev: PointerEvent) => scrub(ev);
		const up   = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
		window.addEventListener("pointermove", move);
		window.addEventListener("pointerup", up);
	}
	function scrub(e: PointerEvent | React.PointerEvent) {
		const el = gridRef.current;
		if (!el) return;
		const rect = el.getBoundingClientRect();
		const t = Math.max(0, Math.min(duration, ((e.clientX - rect.left) / rect.width) * duration));
		onSeek(t);
	}

	// Camera keyframe times + device keyframe times
	const camTimes = keyframeStore.camera.map(k => k.time);
	const devTimes = keyframeStore.device.map(k => k.time);
	const hasKf = camTimes.length > 0 || devTimes.length > 0;

	// Ruler ticks
	const ticks: { t: number; major: boolean }[] = [];
	const tickStep = duration <= 6 ? 0.25 : duration <= 12 ? 0.5 : 1;
	for (let t = 0; t <= duration + 0.001; t += tickStep) {
		ticks.push({ t: Math.min(t, duration), major: Math.abs(t - Math.round(t / (tickStep * 4)) * (tickStep * 4)) < 0.001 });
	}

	const playheadPct = (position / duration) * 100;

	const DEVICE_PROPS = ["Position", "Rotation", "Scale"];
	const CAMERA_PROPS = ["Position", "FoV"];

	return (
		<>
			<div className="tl-tracks">
				<div className="tl-tracks-hd">
					<span>TIMELINE</span>
					<div className="seg" style={{ fontSize: 11 }}>
						<button type="button" className="on">Layers</button>
						<button type="button">Curves</button>
					</div>
				</div>
				<div className="tl-tracks-list">
					<div className="tl-row head">
						<span className="chev">▾</span>
						<span className="ico">📱</span>
						<span className="nm">Device</span>
					</div>
					{DEVICE_PROPS.map(p => (
						<div key={p} className={"tl-row indent" + (p === "Rotation" && hasKf ? " active" : "")}>
							<span className="ico"><KFIcon active={p === "Rotation" && hasKf} /></span>
							<span className="nm">{p}</span>
							<span className="val">{devTimes.length > 0 ? `${devTimes.length} kf` : "—"}</span>
						</div>
					))}

					<div className="tl-row head">
						<span className="chev">▾</span>
						<span className="ico">🎥</span>
						<span className="nm">Camera · Main</span>
					</div>
					{CAMERA_PROPS.map(p => (
						<div key={p} className="tl-row indent">
							<span className="ico"><KFIcon active={false} /></span>
							<span className="nm">{p}</span>
							<span className="val">{camTimes.length > 0 ? `${camTimes.length} kf` : "—"}</span>
						</div>
					))}

					<div className="tl-row head">
						<span className="chev">▸</span>
						<span className="ico">🌅</span>
						<span className="nm">Scene</span>
					</div>
				</div>
			</div>

			<div className="tl-grid">
				<div className="tl-ruler" ref={gridRef} onPointerDown={onScrubStart}>
					{ticks.map((tk, i) => (
						<div
							key={i}
							className={"tl-ruler-tick" + (tk.major ? " major" : "")}
							style={{ left: `${(tk.t / duration) * 100}%` }}
						>
							{tk.major && <div className="lab">{tk.t.toFixed(tk.t < 10 ? 1 : 0)}s</div>}
						</div>
					))}
					<div className="tl-playhead" style={{ left: `${playheadPct}%` }} />
				</div>

				<div className="tl-body">
					{/* Device head lane */}
					<div className="tl-lane head" />
					{/* Device property lanes */}
					{DEVICE_PROPS.map(p => (
						<div key={p} className={"tl-lane" + (p === "Rotation" && hasKf ? " active" : "")}>
							{devTimes.length > 0 && (
								<div className="tl-bar" style={{ left: 0, width: `${((devTimes[devTimes.length - 1] - devTimes[0]) / duration) * 100}%`, marginLeft: `${(devTimes[0] / duration) * 100}%` }} />
							)}
							{devTimes.map((k, j) => (
								<div
									key={j}
									className={"tl-kf" + (p !== "Rotation" || !hasKf ? " dim" : "")}
									style={{ left: `${(k / duration) * 100}%` }}
								/>
							))}
						</div>
					))}

					{/* Camera head lane */}
					<div className="tl-lane head" />
					{/* Camera property lanes */}
					{CAMERA_PROPS.map(p => (
						<div key={p} className="tl-lane">
							{camTimes.length > 0 && (
								<div className="tl-bar" style={{ left: 0, width: `${((camTimes[camTimes.length - 1] - camTimes[0]) / duration) * 100}%`, marginLeft: `${(camTimes[0] / duration) * 100}%` }} />
							)}
							{camTimes.map((k, j) => (
								<div key={j} className="tl-kf dim" style={{ left: `${(k / duration) * 100}%` }} />
							))}
						</div>
					))}

					{/* Scene head lane */}
					<div className="tl-lane head" />

					<div className="tl-playhead" style={{ left: `${playheadPct}%` }} />
				</div>
			</div>
		</>
	);
}

function KFIcon({ active }: { active: boolean }) {
	return (
		<svg viewBox="0 0 14 14" width="12" height="12">
			<rect
				x="4" y="4" width="6" height="6" transform="rotate(45 7 7)"
				fill={active ? "var(--accent)" : "var(--fg-3)"}
			/>
		</svg>
	);
}

// ─── Screen-Studio-style timeline ─────────────────────────────────────────
function ScreenStudioTimeline({ position, duration, onSeek }: Omit<TimelineProps, "style" | "isPlaying">) {
	const ref = useRef<HTMLDivElement>(null);

	const devKf = keyframeStore.device;
	const clips = devKf.length >= 2
		? devKf.slice(0, -1).map((k, i) => ({
				t: k.time,
				d: devKf[i + 1].time - k.time,
				name: `Move ${i + 1}`,
				c: ["#5C9CFF", "#7C5CFF", "#FF7B8B", "#65D49C", "#FFC857"][i % 5],
		  }))
		: [
				{ t: 0,   d: 2.0, name: "Spin in",    c: "#5C9CFF" },
				{ t: 2.0, d: 1.5, name: "Settle",     c: "#7C5CFF" },
				{ t: 3.5, d: 1.5, name: "Hold",       c: "#65D49C" },
				{ t: 5.0, d: 1.0, name: "Push out",   c: "#FFC857" },
		  ];

	function onDown(e: React.PointerEvent) {
		seek(e);
		const mv = (ev: PointerEvent) => seek(ev);
		const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
		window.addEventListener("pointermove", mv);
		window.addEventListener("pointerup", up);
	}
	function seek(e: PointerEvent | React.PointerEvent) {
		const el = ref.current;
		if (!el) return;
		const r = el.getBoundingClientRect();
		onSeek(Math.max(0, Math.min(duration, ((e.clientX - r.left) / r.width) * duration)));
	}

	const majorCount = Math.ceil(duration) + 1;

	return (
		<>
			<div className="tl-tracks" style={{ flexBasis: 200 }}>
				<div className="tl-tracks-hd"><span>ANIMATION</span></div>
				<div className="tl-tracks-list">
					<div className="tl-row head"><span className="ico">📱</span><span className="nm">Device</span></div>
					<div className="tl-row indent"><span className="nm">Transform</span></div>
					<div className="tl-row head"><span className="ico">🎥</span><span className="nm">Camera</span></div>
					<div className="tl-row indent"><span className="nm">Move</span></div>
				</div>
			</div>
			<div className="tl-grid">
				<div className="tl-ruler" ref={ref} onPointerDown={onDown}>
					{Array.from({ length: majorCount }, (_, i) => (
						<div key={i} className="tl-ruler-tick major" style={{ left: `${(i / duration) * 100}%` }}>
							<div className="lab">{i}s</div>
						</div>
					))}
					<div className="tl-playhead" style={{ left: `${(position / duration) * 100}%` }} />
				</div>
				<div className="tl-body" style={{ padding: "14px 4px" }}>
					{[clips, clips.slice(0, 2).map(c => ({ ...c, c: "#5C9CFF" }))].map((row, r) => (
						<div key={r} style={{ position: "relative", height: 44, marginBottom: 8 }}>
							{row.map((cl, i) => (
								<div
									key={i}
									style={{
										position: "absolute",
										left: `${(cl.t / duration) * 100}%`,
										width: `${(cl.d / duration) * 100}%`,
										top: 2, bottom: 2,
										background: `linear-gradient(180deg, ${cl.c}cc, ${cl.c}77)`,
										border: `0.5px solid ${cl.c}`,
										borderRadius: 8, padding: "4px 10px",
										fontSize: 11.5, fontWeight: 500, color: "#fff",
										display: "flex", alignItems: "center",
										overflow: "hidden", whiteSpace: "nowrap",
									}}
								>
									{cl.name}
								</div>
							))}
						</div>
					))}
					<div className="tl-playhead" style={{ left: `${(position / duration) * 100}%` }} />
				</div>
			</div>
		</>
	);
}

// ─── Novel radial timeline ─────────────────────────────────────────────────
function NovelTimeline({ position, duration, onSeek }: Omit<TimelineProps, "style" | "isPlaying">) {
	const ringRef = useRef<HTMLDivElement>(null);
	const angle = (position / duration) * Math.PI * 2 - Math.PI / 2;

	const allKf = [
		...keyframeStore.device.map(k => ({ t: k.time, layer: "Device",  c: "#7C5CFF" })),
		...keyframeStore.camera.map(k => ({ t: k.time, layer: "Camera",  c: "#5C9CFF" })),
	].sort((a, b) => a.t - b.t);

	const kfList = allKf.length > 0 ? allKf : [
		{ t: 0,   layer: "Start",    c: "#7C5CFF" },
		{ t: duration * 0.33, layer: "Mid",  c: "#5C9CFF" },
		{ t: duration * 0.67, layer: "Late", c: "#FF7B8B" },
		{ t: duration, layer: "End", c: "#65D49C" },
	];

	function onClick(e: React.MouseEvent) {
		const el = ringRef.current;
		if (!el) return;
		const r = el.getBoundingClientRect();
		const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
		const dx = e.clientX - cx, dy = e.clientY - cy;
		let a = Math.atan2(dy, dx) + Math.PI / 2;
		if (a < 0) a += Math.PI * 2;
		onSeek((a / (Math.PI * 2)) * duration);
	}

	return (
		<div style={{ flex: 1, display: "flex", alignItems: "center", gap: 24, padding: 24, minWidth: 0 }}>
			<div ref={ringRef} onClick={onClick} style={{ width: 200, height: 200, position: "relative", flex: "0 0 200px" }}>
				<svg viewBox="0 0 200 200" style={{ width: "100%", height: "100%" }}>
					<defs>
						<linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
							<stop offset="0" stopColor="var(--accent)" />
							<stop offset="1" stopColor="#5C9CFF" />
						</linearGradient>
					</defs>
					<circle cx="100" cy="100" r="86" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
					<circle cx="100" cy="100" r="86" fill="none" stroke="url(#ring-grad)" strokeWidth="2"
						strokeDasharray={`${(position / duration) * 540} 540`}
						transform="rotate(-90 100 100)" strokeLinecap="round"
					/>
					{kfList.map((k, i) => {
						const a = (k.t / duration) * Math.PI * 2 - Math.PI / 2;
						const x = 100 + Math.cos(a) * 86;
						const y = 100 + Math.sin(a) * 86;
						return <rect key={i} x={x - 4} y={y - 4} width="8" height="8" transform={`rotate(45 ${x} ${y})`} fill={k.c} />;
					})}
					<circle
						cx={100 + Math.cos(angle) * 86} cy={100 + Math.sin(angle) * 86} r="7"
						fill="#fff" stroke="var(--accent)" strokeWidth="2"
					/>
				</svg>
				<div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", pointerEvents: "none", fontVariantNumeric: "tabular-nums" }}>
					<div style={{ textAlign: "center" }}>
						<div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em" }}>{position.toFixed(2)}s</div>
						<div style={{ fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.06em", textTransform: "uppercase" }}>of {duration.toFixed(1)}s</div>
					</div>
				</div>
			</div>

			<div style={{ flex: 1, minWidth: 0 }}>
				<div style={{ fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 10 }}>Keyframes</div>
				<div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 6 }}>
					{kfList.map((k, i) => (
						<button
							key={i}
							type="button"
							onClick={() => onSeek(k.t)}
							style={{
								display: "flex", alignItems: "center", gap: 8,
								padding: "7px 10px", borderRadius: 8,
								background: Math.abs(position - k.t) < 0.05 ? "var(--bg-3)" : "var(--bg-2)",
								border: `0.5px solid ${Math.abs(position - k.t) < 0.05 ? k.c : "var(--line-2)"}`,
								color: "var(--fg)", fontSize: 12, textAlign: "left",
							}}
						>
							<span style={{ width: 8, height: 8, background: k.c, transform: "rotate(45deg)", boxShadow: `0 0 6px ${k.c}99`, flexShrink: 0 }} />
							<span style={{ flex: 1 }}>{k.layer}</span>
							<span style={{ color: "var(--fg-4)", fontVariantNumeric: "tabular-nums" }}>{k.t.toFixed(2)}s</span>
						</button>
					))}
				</div>
			</div>
		</div>
	);
}
