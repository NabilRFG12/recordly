import { useState } from "react";
import { Icon } from "./Icons";

export interface ExportSettings {
	format: "mp4" | "webm";
	width: number;
	height: number;
	fps: 24 | 30 | 60;
	transparent: boolean;
}

interface ExportModalProps {
	onClose: () => void;
	onStart: (settings: ExportSettings) => void;
	duration: number;
	isExporting: boolean;
	progress: number;
}

const SIZE_PRESETS = {
	"1080p": { w: 1920, h: 1080, label: "1080p · Full HD" },
	"4k":    { w: 3840, h: 2160, label: "4K · Ultra HD" },
	sq:      { w: 1080, h: 1080, label: "Square · 1:1" },
	"9x16":  { w: 1080, h: 1920, label: "Vertical · 9:16" },
} as const;

type SizeKey = keyof typeof SIZE_PRESETS;

export function ExportModal({ onClose, onStart, duration, isExporting, progress }: ExportModalProps) {
	const [format, setFormat] = useState<"mp4" | "webm">("mp4");
	const [sizeKey, setSizeKey] = useState<SizeKey>("1080p");
	const [fps, setFps] = useState<24 | 30 | 60>(30);
	const [transparent, setTransparent] = useState(false);

	const sz = SIZE_PRESETS[sizeKey];
	const totalFrames = Math.ceil(duration * fps);
	const estMb = (sz.w * sz.h * fps * duration / 1e8).toFixed(1);
	const estSec = Math.round(sz.w * sz.h * fps / 4e6);

	function handleStart() {
		onStart({ format, width: sz.w, height: sz.h, fps, transparent });
	}

	return (
		<div className="modal-bg" onClick={onClose}>
			<div className="modal" style={{ width: "min(560px, 92vw)" }} onClick={e => e.stopPropagation()}>
				<div className="modal-hd">
					<div>
						<h2>Export</h2>
						<p>Render the timeline to video.</p>
					</div>
					<button type="button" className="modal-x" onClick={onClose}><Icon name="x" /></button>
				</div>

				<div className="modal-bd" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
					<ExportRow label="Format">
						<div className="seg" style={{ width: "100%" }}>
							{(["mp4", "webm"] as const).map(f => (
								<button key={f} type="button" className={format === f ? "on" : ""} onClick={() => setFormat(f)}
									style={{ flex: 1, padding: "6px 0", textTransform: "uppercase", letterSpacing: "0.04em" }}>
									{f}
								</button>
							))}
						</div>
					</ExportRow>

					<ExportRow label="Size">
						<div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 6 }}>
							{(Object.entries(SIZE_PRESETS) as [SizeKey, typeof SIZE_PRESETS[SizeKey]][]).map(([id, s]) => (
								<button key={id} type="button" onClick={() => setSizeKey(id)}
									style={{
										display: "flex", justifyContent: "space-between", alignItems: "center",
										padding: "8px 10px",
										border: `1px solid ${sizeKey === id ? "var(--accent)" : "var(--line-2)"}`,
										borderRadius: 8,
										background: sizeKey === id ? "rgba(124,92,255,0.10)" : "var(--bg-2)",
										color: "var(--fg)", fontSize: 12,
									}}>
									<span>{s.label}</span>
									<span style={{ color: "var(--fg-4)", fontVariantNumeric: "tabular-nums" }}>{s.w}×{s.h}</span>
								</button>
							))}
						</div>
					</ExportRow>

					<ExportRow label="Frame rate">
						<div className="seg" style={{ width: "100%" }}>
							{([24, 30, 60] as const).map(f => (
								<button key={f} type="button" className={fps === f ? "on" : ""} onClick={() => setFps(f)} style={{ flex: 1 }}>
									{f}fps
								</button>
							))}
						</div>
					</ExportRow>

					<ExportRow label="Background">
						<label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--fg-2)" }}>
							<input type="checkbox" checked={transparent} onChange={e => setTransparent(e.target.checked)} />
							Transparent (PNG sequence)
						</label>
					</ExportRow>

					{/* Stats */}
					<div style={{ border: "1px solid var(--line)", borderRadius: 10, padding: 12, background: "rgba(0,0,0,0.2)", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 12, fontVariantNumeric: "tabular-nums" }}>
						<span style={{ color: "var(--fg-3)" }}>Duration</span>
						<span style={{ textAlign: "right" }}>{duration.toFixed(1)} s</span>
						<span style={{ color: "var(--fg-3)" }}>Total frames</span>
						<span style={{ textAlign: "right" }}>{totalFrames}</span>
						<span style={{ color: "var(--fg-3)" }}>Est. file size</span>
						<span style={{ textAlign: "right" }}>~{estMb} MB</span>
						<span style={{ color: "var(--fg-3)" }}>Est. render</span>
						<span style={{ textAlign: "right" }}>~{estSec} s</span>
					</div>

					{/* Progress bar */}
					{isExporting && (
						<div style={{ background: "var(--bg-2)", borderRadius: 6, height: 6, overflow: "hidden", border: "1px solid var(--line)" }}>
							<div style={{ height: "100%", width: `${progress * 100}%`, background: "var(--accent)", borderRadius: 6, transition: "width 0.2s linear" }} />
						</div>
					)}
				</div>

				<div className="modal-ft">
					<span style={{ fontSize: 11.5, color: "var(--fg-3)" }}>Rendered locally with WebCodecs</span>
					<div style={{ display: "flex", gap: 8 }}>
						<button type="button" className="btn ghost" onClick={onClose} disabled={isExporting}>Cancel</button>
						<button type="button" className="btn primary" onClick={handleStart} disabled={isExporting}>
							{isExporting
								? `Rendering… ${Math.round(progress * 100)}%`
								: <><Icon name="export" size={12} /> Start render</>
							}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

function ExportRow({ label, children }: { label: string; children: React.ReactNode }) {
	return (
		<div>
			<div style={{ fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
			{children}
		</div>
	);
}
