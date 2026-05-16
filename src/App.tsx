import { useCallback, useEffect, useRef, useState } from "react";
import { MockupScene } from "@/scene/MockupScene";
import type { HdriPreset } from "@/scene/MockupScene";
import { useAnimationTimeline } from "@/hooks/engine/useAnimationTimeline";
import { useVideoUpload } from "@/hooks/engine/useVideoUpload";
import { generateAnimation } from "@/engine/claudeBridge";
import { exportAnimation, downloadBlob } from "@/engine/exportPipeline";
import { Icon } from "@/components/studio/Icons";
import { ScenePanel } from "@/components/studio/ScenePanel";
import { InspectorPanel } from "@/components/studio/InspectorPanel";
import { Timeline } from "@/components/studio/Timeline";
import type { TimelineStyle } from "@/components/studio/Timeline";
import { AIPanel } from "@/components/studio/AIPanel";
import type { AIPlacement } from "@/components/studio/AIPanel";
import { ExportModal } from "@/components/studio/ExportModal";
import type { ExportSettings } from "@/components/studio/ExportModal";
import { PresetsModal } from "@/components/studio/PresetsModal";

const DURATION = 6;

export default function App() {
	// ─── Engine hooks ──────────────────────────────────────────────────────
	const [timeline, controls] = useAnimationTimeline(DURATION);
	const [videoState, videoControls] = useVideoUpload();

	// ─── Scene settings ────────────────────────────────────────────────────
	const [deviceType, setDeviceType] = useState<"phone" | "laptop" | "tablet">("phone");
	const [deviceId,   setDeviceId]   = useState("iphone15pro");
	const [hdri,       setHdri]       = useState<HdriPreset>("studio");
	const [background, setBackground] = useState<string | null>(null);
	const [depthOfField, setDepthOfField] = useState(false);
	const [bloom,        setBloom]        = useState(false);

	// ─── UI state ──────────────────────────────────────────────────────────
	const [selected,      setSelected]     = useState("device");
	const [aiOpen,        setAIOpen]       = useState(false);
	const [presetsOpen,   setPresetsOpen]  = useState(false);
	const [exportOpen,    setExportOpen]   = useState(false);
	const [timelineStyle, setTimelineStyle] = useState<TimelineStyle>("ae");
	const [aiPlacement,   setAIPlacement]  = useState<AIPlacement>("modal");
	const [toast,         setToast]        = useState<string | null>(null);

	// ─── Generation ────────────────────────────────────────────────────────
	const [isGenerating,  setIsGenerating]  = useState(false);
	const [apiKey,        setApiKey]        = useState(() => sessionStorage.getItem("mockly_api_key") ?? "");

	// ─── Export ────────────────────────────────────────────────────────────
	const [isExporting,   setIsExporting]   = useState(false);
	const [exportProgress, setExportProgress] = useState(0);
	const sceneCanvasRef = useRef<HTMLCanvasElement | null>(null);

	// ─── Persist API key ───────────────────────────────────────────────────
	useEffect(() => {
		sessionStorage.setItem("mockly_api_key", apiKey);
	}, [apiKey]);

	// ─── Accent CSS variable ───────────────────────────────────────────────
	useEffect(() => {
		document.documentElement.style.setProperty("--accent", "#7C5CFF");
	}, []);

	// ─── Video sync ────────────────────────────────────────────────────────
	useEffect(() => {
		videoControls.seekTo(timeline.position);
	}, [timeline.position, videoControls]);

	useEffect(() => {
		if (timeline.isPlaying) {
			videoControls.play();
		} else {
			videoControls.pause();
		}
	}, [timeline.isPlaying, videoControls]);

	// ─── Keyboard shortcuts ────────────────────────────────────────────────
	useEffect(() => {
		function handler(e: KeyboardEvent) {
			if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
			if (e.key === " ") { e.preventDefault(); timeline.isPlaying ? controls.pause() : controls.play(); }
			if (e.key === "g" || e.key === "G") setAIOpen(true);
			if (e.key === "Escape") { setAIOpen(false); setPresetsOpen(false); setExportOpen(false); }
		}
		window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	}, [timeline.isPlaying, controls]);

	// ─── Drag & drop video ─────────────────────────────────────────────────
	const handleDrop = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		const file = e.dataTransfer.files[0];
		if (file?.type.startsWith("video/")) videoControls.loadFile(file);
	}, [videoControls]);

	// ─── Time format ───────────────────────────────────────────────────────
	function fmtTime(s: number) {
		const m = Math.floor(s / 60);
		const sec = (s % 60).toFixed(2).padStart(5, "0");
		return `${m}:${sec}`;
	}

	// ─── AI generation ─────────────────────────────────────────────────────
	const handleGenerate = useCallback(async (opts: { style: string; userPrompt?: string }) => {
		setAIOpen(false);
		setIsGenerating(true);
		showToast("Generating animation…");
		try {
			await generateAnimation({
				apiKey,
				style: opts.style as "apple" | "tiktok" | "cinematic" | "minimal",
				duration: timeline.duration,
				fps: 30,
				deviceType,
				userPrompt: opts.userPrompt,
				onProgress: () => {},
				onFinalize: (summary) => {
					showToast(`Generated · ${summary}`);
					controls.seek(0);
					controls.play();
				},
			});
		} catch (err) {
			showToast(`Error: ${err instanceof Error ? err.message : "Generation failed"}`);
		} finally {
			setIsGenerating(false);
		}
	}, [apiKey, timeline.duration, deviceType, controls]);

	// ─── Export ────────────────────────────────────────────────────────────
	const handleExport = useCallback(async (settings: ExportSettings) => {
		setExportOpen(false);
		setIsExporting(true);
		setExportProgress(0);
		showToast(`Rendering ${settings.width}×${settings.height}…`);
		try {
			const result = await exportAnimation({
				duration: timeline.duration,
				fps: settings.fps,
				width: settings.width,
				height: settings.height,
				onProgress: setExportProgress,
				renderFrame: async (canvas, time) => {
					controls.seek(time);
					await new Promise(r => requestAnimationFrame(r));
					const src = sceneCanvasRef.current;
					if (!src) return;
					const ctx = canvas.getContext("2d");
					if (!ctx) return;
					ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
				},
			});
			downloadBlob(result.blob, `mockly-export.${settings.format}`);
			showToast(`Export complete · ${(result.durationMs / 1000).toFixed(1)}s render time`);
		} catch (err) {
			showToast(`Export failed: ${err instanceof Error ? err.message : "unknown error"}`);
		} finally {
			setIsExporting(false);
			setExportProgress(0);
		}
	}, [timeline.duration, controls]);

	// ─── Toast helper ──────────────────────────────────────────────────────
	function showToast(msg: string) {
		setToast(msg);
		setTimeout(() => setToast(null), 3500);
	}

	// ─── Presets pick ──────────────────────────────────────────────────────
	function handlePresetPick(device: string, scene: string, type: "phone" | "laptop" | "tablet") {
		setDeviceId(device);
		setDeviceType(type);
		// Map scene id to hdri preset
		const hdriMap: Record<string, HdriPreset> = {
			studio: "studio", sunset: "sunset", forest: "forest",
			paper: "studio", gradient: "studio", city: "city",
			dawn: "dawn", apartment: "apartment",
		};
		setHdri(hdriMap[scene] ?? "studio");
		setPresetsOpen(false);
	}

	return (
		<div className="app">
			{/* ─── Header ──────────────────────────────────────────────────── */}
			<header className="hdr">
				<div className="hdr-l">
					<div className="brand">
						<div className="brand-mark" />
						<div className="brand-name">Mockly <span>· 3D Studio</span></div>
					</div>
					<button type="button" className="crumb">
						<span>Untitled</span>
						<span className="crumb-sep">/</span>
						<b>My animation</b>
					</button>
				</div>

				<div className="hdr-c">
					<div className="transport">
						<button type="button" className="t-btn" onClick={() => controls.seek(0)} title="Go to start">
							<Icon name="prev" size={12} />
						</button>
						<button type="button" className="t-btn play" onClick={() => timeline.isPlaying ? controls.pause() : controls.play()} title="Play (Space)">
							<Icon name={timeline.isPlaying ? "pause" : "play"} size={12} />
						</button>
						<button type="button" className="t-btn" onClick={() => controls.seek(timeline.duration)} title="Go to end">
							<Icon name="next" size={12} />
						</button>
						<span className="t-time">{fmtTime(timeline.position)} / {fmtTime(timeline.duration)}</span>
					</div>
				</div>

				<div className="hdr-r">
					<button type="button" className="btn ghost"><Icon name="share" size={12} /> Share</button>
					<button type="button" className="btn" onClick={() => setAIOpen(true)} style={{ position: "relative" }}>
						<span style={{ width: 14, height: 14, borderRadius: 4, background: "linear-gradient(135deg, #B5A1FF, #7C5CFF)", display: "grid", placeItems: "center", flexShrink: 0 }}>
							<Icon name="spark" size={9} color="#fff" />
						</span>
						Generate <span className="kbd">G</span>
					</button>
					<button type="button" className="btn primary" onClick={() => setExportOpen(true)}>
						<Icon name="export" size={12} /> Export
					</button>
				</div>
			</header>

			{/* ─── Body ────────────────────────────────────────────────────── */}
			<div className="body">
				<ScenePanel
					selected={selected}
					onSelect={setSelected}
					onOpenPresets={() => setPresetsOpen(true)}
					deviceType={deviceType}
					videoReady={videoState.isReady}
					duration={timeline.duration}
				/>

				{/* Viewport */}
				<div className="panel-viewport" onDrop={handleDrop} onDragOver={e => e.preventDefault()}>
					<MockupScene
						cameraValues={timeline.cameraValues}
						deviceValues={timeline.deviceValues}
						screenTexture={videoState.videoTexture}
						deviceType={deviceType}
						hdri={hdri}
						background={background}
						depthOfField={depthOfField}
						bloom={bloom}
						canvasRef={sceneCanvasRef}
					/>

					{/* Empty-state hint */}
					{!videoState.isReady && (
						<div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.1)", pointerEvents: "none", fontSize: 13 }}>
							Drop a screen recording here
						</div>
					)}

					{/* Viewport overlays */}
					<div className="vp-overlay">
						<div className="vp-topbar">
							<div className="vp-chip-row">
								<div className="vp-chip"><span className="dot" />Live · 60fps</div>
								<div className="vp-chip">📐 Camera <b>· Main</b></div>
							</div>
							<div className="vp-chip-row">
								<div className="vp-chip">
									{(timeline.position / timeline.duration * 100).toFixed(0)}% · <b>Frame {Math.round(timeline.position * 60)}</b>
								</div>
							</div>
						</div>

						<div className="vp-floater left-m">
							<button type="button" className="vp-tool on" title="Orbit"><Icon name="orbit" /></button>
							<button type="button" className="vp-tool" title="Pan"><Icon name="pan" /></button>
							<button type="button" className="vp-tool" title="Zoom"><Icon name="zoom" /></button>
						</div>

						<div className="vp-floater bottom-c">
							<button type="button" className="vp-tool" title="Front">F</button>
							<button type="button" className="vp-tool on" title="3/4 view">¾</button>
							<button type="button" className="vp-tool" title="Top">T</button>
							<div style={{ width: 1, background: "rgba(255,255,255,0.1)", margin: "4px 2px" }} />
							<button type="button" className="vp-tool" title="Timeline style AE" onClick={() => setTimelineStyle("ae")} style={timelineStyle === "ae" ? { color: "var(--accent)" } : {}}>AE</button>
							<button type="button" className="vp-tool" title="Timeline style Clips" onClick={() => setTimelineStyle("screenstudio")} style={timelineStyle === "screenstudio" ? { color: "var(--accent)" } : {}}>CL</button>
							<button type="button" className="vp-tool" title="Timeline style Radial" onClick={() => setTimelineStyle("novel")} style={timelineStyle === "novel" ? { color: "var(--accent)" } : {}}>◎</button>
						</div>

						<div className="vp-hint">
							<span><kbd>Space</kbd> play</span>
							<span><kbd>G</kbd> generate</span>
							<span>drop video to map screen</span>
						</div>

						{!aiOpen && (
							<button type="button" className="vp-fab" onClick={() => setAIOpen(true)}>
								<span className="spark"><Icon name="spark" size={14} color="#fff" /></span>
								Generate with AI
							</button>
						)}

						{/* AI sidebar / float overlays */}
						{aiOpen && aiPlacement === "sidebar" && (
							<AIPanel
								shape="sidebar"
								onClose={() => setAIOpen(false)}
								onGenerate={handleGenerate}
								isGenerating={isGenerating}
								apiKey={apiKey}
								onApiKeyChange={setApiKey}
								deviceType={deviceType}
								duration={timeline.duration}
							/>
						)}
						{aiOpen && aiPlacement === "float" && (
							<AIPanel
								shape="float"
								onClose={() => setAIOpen(false)}
								onGenerate={handleGenerate}
								isGenerating={isGenerating}
								apiKey={apiKey}
								onApiKeyChange={setApiKey}
								deviceType={deviceType}
								duration={timeline.duration}
							/>
						)}
					</div>
				</div>

				<InspectorPanel
					selected={selected}
					time={timeline.position}
					deviceValues={timeline.deviceValues}
					cameraValues={timeline.cameraValues}
					hdri={hdri}
					background={background}
					depthOfField={depthOfField}
					bloom={bloom}
					onHdriChange={setHdri}
					onBackgroundChange={setBackground}
					onDepthOfFieldChange={setDepthOfField}
					onBloomChange={setBloom}
				/>

				<div className="panel-timeline">
					<Timeline
						position={timeline.position}
						duration={timeline.duration}
						isPlaying={timeline.isPlaying}
						onSeek={controls.seek}
						style={timelineStyle}
					/>
				</div>
			</div>

			{/* ─── AI modal ─────────────────────────────────────────────── */}
			{aiOpen && aiPlacement === "modal" && (
				<AIPanel
					shape="modal"
					onClose={() => setAIOpen(false)}
					onGenerate={handleGenerate}
					isGenerating={isGenerating}
					apiKey={apiKey}
					onApiKeyChange={setApiKey}
					deviceType={deviceType}
					duration={timeline.duration}
				/>
			)}

			{/* ─── Presets modal ────────────────────────────────────────── */}
			{presetsOpen && (
				<PresetsModal
					onClose={() => setPresetsOpen(false)}
					currentDevice={deviceId}
					currentScene={hdri}
					onPick={handlePresetPick}
				/>
			)}

			{/* ─── Export modal ─────────────────────────────────────────── */}
			{exportOpen && (
				<ExportModal
					onClose={() => setExportOpen(false)}
					onStart={handleExport}
					duration={timeline.duration}
					isExporting={isExporting}
					progress={exportProgress}
				/>
			)}

			{/* ─── Settings strip (bottom of right inspector) ───────────── */}
			<div style={{
				position: "fixed", bottom: 14, right: 14,
				display: "flex", gap: 6, alignItems: "center", zIndex: 10,
			}}>
				<div className="vp-chip" style={{ fontSize: 11 }}>
					AI placement:&nbsp;
					{(["modal", "sidebar", "float"] as AIPlacement[]).map(p => (
						<button
							key={p}
							type="button"
							onClick={() => setAIPlacement(p)}
							style={{
								background: aiPlacement === p ? "var(--accent)" : "transparent",
								border: 0, color: aiPlacement === p ? "#fff" : "var(--fg-3)",
								borderRadius: 4, padding: "2px 6px", fontSize: 11,
							}}
						>
							{p}
						</button>
					))}
				</div>
			</div>

			{/* ─── Toast ────────────────────────────────────────────────── */}
			{toast && (
				<div className="toast">
					<span className="pulse" />
					{toast}
				</div>
			)}
		</div>
	);
}
