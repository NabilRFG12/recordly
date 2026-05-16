import { useState } from "react";
import { Icon } from "./Icons";
import type { GenerateAnimationArgs } from "@/engine/claudeBridge";

export type AIPlacement = "modal" | "sidebar" | "float";

interface AIPanelProps {
	shape: AIPlacement;
	onClose: () => void;
	onGenerate: (opts: { style: GenerateAnimationArgs["style"]; userPrompt?: string }) => void;
	isGenerating: boolean;
	apiKey: string;
	onApiKeyChange: (key: string) => void;
	deviceType: string;
	duration: number;
}

const AI_PRESETS: {
	id: GenerateAnimationArgs["style"];
	name: string;
	sub: string;
	tone: string;
}[] = [
	{ id: "apple",    name: "Hero shot",      sub: "Front, slow rotate, hold",  tone: "linear-gradient(135deg, #7C5CFF, #4A2DD6)" },
	{ id: "cinematic",name: "Product reveal", sub: "Spin-in from behind",       tone: "linear-gradient(135deg, #FF7B8B, #C93DFF)" },
	{ id: "tiktok",   name: "Feature demo",   sub: "Tilt + push-in on screen",  tone: "linear-gradient(135deg, #5C9CFF, #25B5A0)" },
	{ id: "minimal",  name: "Floating",       sub: "Idle bob, near-static",     tone: "linear-gradient(135deg, #FFC857, #FF7B5B)" },
];

export function AIPanel({ shape, onClose, onGenerate, isGenerating, apiKey, onApiKeyChange, deviceType, duration }: AIPanelProps) {
	const [prompt, setPrompt] = useState("Show the home screen, rotate to reveal the side, end in a clean hero shot.");
	const [pickedPreset, setPickedPreset] = useState<GenerateAnimationArgs["style"]>("apple");

	const deviceLabel = deviceType === "phone" ? "📱 iPhone 15 Pro" : deviceType === "laptop" ? "💻 MacBook Pro" : "📱 iPad Pro";

	const content = (
		<>
			<div className="modal-hd">
				<div>
					<h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>
						<span style={{
							width: 22, height: 22, borderRadius: 6,
							background: "linear-gradient(135deg, #B5A1FF, #7C5CFF 50%, #4A2DD6)",
							display: "grid", placeItems: "center",
							boxShadow: "0 0 14px rgba(124,92,255,0.5)",
						}}>
							<Icon name="spark" size={13} color="#fff" />
						</span>
						Generate animation
					</h2>
					<p style={{ marginTop: 2 }}>Describe the motion or pick a preset.</p>
				</div>
				<button type="button" className="modal-x" onClick={onClose}><Icon name="x" /></button>
			</div>

			<div className="modal-bd" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
				{/* API key */}
				<div>
					<div style={{ fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>Anthropic API Key</div>
					<div className="api-key-row">
						<input
							type="password"
							value={apiKey}
							onChange={e => onApiKeyChange(e.target.value)}
							placeholder="sk-ant-..."
						/>
					</div>
					<div style={{ fontSize: 11, color: "var(--fg-4)", marginTop: 4 }}>BYOK — key stays in your browser, never sent to our servers.</div>
				</div>

				{/* Prompt */}
				<div className="ai-prompt">
					<textarea
						value={prompt}
						onChange={e => setPrompt(e.target.value)}
						placeholder="e.g. Start spinning from the side, settle on front, push in on the screen…"
					/>
					<div className="ai-prompt-row">
						<div style={{ display: "flex", gap: 6 }}>
							<span className="ai-tag">{deviceLabel}</span>
							<span className="ai-tag">⏱ {duration.toFixed(1)}s</span>
						</div>
						<div style={{ fontSize: 11, color: "var(--fg-4)" }}>⌘↵ generate</div>
					</div>
				</div>

				{/* Presets */}
				<div>
					<div style={{ fontSize: 11, color: "var(--fg-3)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 4 }}>Presets</div>
					<div className="ai-presets">
						{AI_PRESETS.map(p => (
							<button
								key={p.id}
								type="button"
								className={"ai-preset" + (pickedPreset === p.id ? " on" : "")}
								onClick={() => setPickedPreset(p.id)}
							>
								<div className="thumb" style={{ background: p.tone }}>
									<PresetSvg id={p.id} />
								</div>
								<div className="nm">{p.name}</div>
								<div className="sub">{p.sub}</div>
							</button>
						))}
					</div>
				</div>
			</div>

			<div className="modal-ft">
				<div style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 11.5, color: "var(--fg-3)" }}>
					<span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34D399", boxShadow: "0 0 6px #34D399" }} />
					Mockly Studio · AI
				</div>
				<div style={{ display: "flex", gap: 8 }}>
					<button type="button" className="btn ghost" onClick={onClose} disabled={isGenerating}>Cancel</button>
					<button
						type="button"
						className="btn primary"
						disabled={isGenerating || !apiKey}
						onClick={() => onGenerate({ style: pickedPreset, userPrompt: prompt })}
					>
						{isGenerating
							? <><span style={{ width: 10, height: 10, borderRadius: "50%", border: "1.5px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", animation: "spin 0.7s linear infinite", display: "inline-block" }} /> Generating…</>
							: <><Icon name="spark" size={12} /> Generate</>
						}
					</button>
				</div>
			</div>
			<style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
		</>
	);

	if (shape === "sidebar") return <div className="ai-side">{content}</div>;
	if (shape === "float")   return <div className="ai-float">{content}</div>;
	return (
		<div className="modal-bg" onClick={onClose}>
			<div className="modal" onClick={e => e.stopPropagation()}>{content}</div>
		</div>
	);
}

function PresetSvg({ id }: { id: string }) {
	const stroke = "rgba(255,255,255,0.9)";
	const style: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
	switch (id) {
		case "apple": return (
			<svg viewBox="0 0 100 60" style={style}>
				<rect x="42" y="14" width="16" height="32" rx="3" fill="rgba(255,255,255,0.95)" />
				<circle cx="50" cy="30" r="20" stroke={stroke} fill="none" strokeDasharray="2 3" />
			</svg>
		);
		case "cinematic": return (
			<svg viewBox="0 0 100 60" style={style}>
				<rect x="22" y="14" width="10" height="32" rx="2" fill="rgba(255,255,255,0.4)" transform="rotate(-25 27 30)" />
				<rect x="42" y="14" width="14" height="32" rx="3" fill="rgba(255,255,255,0.7)" transform="rotate(-12 49 30)" />
				<rect x="64" y="14" width="16" height="32" rx="3" fill="rgba(255,255,255,0.95)" />
			</svg>
		);
		case "tiktok": return (
			<svg viewBox="0 0 100 60" style={style}>
				<rect x="42" y="14" width="16" height="32" rx="3" fill="rgba(255,255,255,0.95)" transform="rotate(8 50 30)" />
				<path d="M70 20 L84 14 M70 40 L84 46 M70 30 L84 30" stroke={stroke} strokeLinecap="round" />
			</svg>
		);
		case "minimal": return (
			<svg viewBox="0 0 100 60" style={style}>
				<rect x="42" y="14" width="16" height="32" rx="3" fill="rgba(255,255,255,0.95)" transform="rotate(-4 50 30)" />
				<path d="M20 50 Q40 40 50 50 T80 50" stroke={stroke} fill="none" strokeLinecap="round" />
			</svg>
		);
		default: return null;
	}
}
