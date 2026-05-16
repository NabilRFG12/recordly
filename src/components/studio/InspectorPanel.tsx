import { useState } from "react";
import { Icon } from "./Icons";
import type { FlatValues } from "@/hooks/engine/useAnimationTimeline";
import type { HdriPreset } from "@/scene/MockupScene";

interface InspectorPanelProps {
	selected: string;
	time: number;
	deviceValues: FlatValues;
	cameraValues: FlatValues;
	hdri: HdriPreset;
	background: string | null;
	depthOfField: boolean;
	bloom: boolean;
	onHdriChange: (h: HdriPreset) => void;
	onBackgroundChange: (b: string | null) => void;
	onDepthOfFieldChange: (v: boolean) => void;
	onBloomChange: (v: boolean) => void;
}

const HDRI_OPTIONS: HdriPreset[] = ["studio", "sunset", "city", "forest", "dawn", "apartment"];
const BG_PRESETS = [
	{ color: null,      label: "HDRI",     style: "radial-gradient(60% 60% at 50% 50%, #1a1a22, #0a0a0c 70%)" },
	{ color: "#0a0a0c", label: "Black",    style: "#0a0a0c" },
	{ color: "#f5f1ea", label: "Cream",    style: "#f5f1ea" },
	{ color: "gradient-purple", label: "Purple", style: "linear-gradient(135deg, #6c2da8, #ff7b5b)" },
	{ color: "gradient-blue",   label: "Blue",   style: "linear-gradient(135deg, #4a78ff, #c93dff)" },
];

export function InspectorPanel({
	selected, time, deviceValues, cameraValues,
	hdri, background, depthOfField, bloom,
	onHdriChange, onBackgroundChange, onDepthOfFieldChange, onBloomChange,
}: InspectorPanelProps) {
	const isDevice = selected === "device" || selected === "screen";
	const isCamera = selected === "camera";
	const isScene  = selected === "scene";
	const title = isCamera ? "Camera · Main" : isScene ? "Scene · Studio" : "iPhone 15 Pro";

	return (
		<div className="panel-right">
			<div className="ph">
				<span>{title}</span>
				<div className="ph-acts">
					<button className="ph-icon"><Icon name="menu" /></button>
				</div>
			</div>
			<div className="insp">
				{isDevice && <DeviceInspector time={time} values={deviceValues} />}
				{isCamera && <CameraInspector time={time} values={cameraValues} />}
				{isScene  && (
					<SceneInspector
						hdri={hdri} background={background}
						depthOfField={depthOfField} bloom={bloom}
						onHdriChange={onHdriChange}
						onBackgroundChange={onBackgroundChange}
						onDepthOfFieldChange={onDepthOfFieldChange}
						onBloomChange={onBloomChange}
					/>
				)}
			</div>
		</div>
	);
}

// ─── Number field ──────────────────────────────────────────────────────────
function NumField({ ax, val, unit, kf }: { ax?: string; val: string; unit?: string; kf?: boolean }) {
	return (
		<div className={"numinput" + (kf ? " kf" : "")}>
			{kf && <span className="kf-dot" />}
			{ax && <span className="ax">{ax}</span>}
			<input defaultValue={val} readOnly />
			{unit && <span className="unit">{unit}</span>}
		</div>
	);
}

// ─── Device inspector ──────────────────────────────────────────────────────
function DeviceInspector({ values }: { time: number; values: FlatValues }) {
	const [easing, setEasing] = useState("out");
	const px  = (values["position.x"]  ?? 0).toFixed(2);
	const py  = (values["position.y"]  ?? 0).toFixed(2);
	const pz  = (values["position.z"]  ?? 0).toFixed(2);
	const rx  = (values["rotation.x"]  ?? 0).toFixed(1);
	const ry  = (values["rotation.y"]  ?? 0).toFixed(1);
	const rz  = (values["rotation.z"]  ?? 0).toFixed(1);
	const sc  = (values["scale"]       ?? 1).toFixed(2);

	const CURVES = [
		{ id: "lin", path: "M2 28 L26 4" },
		{ id: "in",  path: "M2 28 C2 28 22 28 26 4" },
		{ id: "out", path: "M2 28 C2 28 12 4 26 4" },
		{ id: "io",  path: "M2 28 C12 28 16 4 26 4" },
	];

	return (
		<>
			<div className="insp-sec">
				<h4>Transform <span className="h-act"><Icon name="kf" color="var(--accent)" /></span></h4>
				<div className="field">
					<span className="field-lbl">Position</span>
					<div className="grp">
						<NumField ax="X" val={px} unit="m" kf />
						<NumField ax="Y" val={py} unit="m" />
						<NumField ax="Z" val={pz} unit="m" />
					</div>
				</div>
				<div className="field">
					<span className="field-lbl">Rotation</span>
					<div className="grp">
						<NumField ax="X" val={rx} unit="°" />
						<NumField ax="Y" val={ry} unit="°" kf />
						<NumField ax="Z" val={rz} unit="°" kf />
					</div>
				</div>
				<div className="field">
					<span className="field-lbl">Scale</span>
					<div className="grp"><NumField ax="U" val={sc} kf /></div>
				</div>
			</div>

			<div className="insp-sec">
				<h4>Easing</h4>
				<div className="curve-pick">
					{CURVES.map(c => (
						<button
							key={c.id}
							type="button"
							className={"curve-cell" + (easing === c.id ? " on" : "")}
							onClick={() => setEasing(c.id)}
						>
							<svg viewBox="0 0 28 32"><path d={c.path} stroke="currentColor" fill="none" strokeWidth="1.5" /></svg>
						</button>
					))}
				</div>
				<div style={{ marginTop: 10, fontSize: 11.5, color: "var(--fg-3)" }}>Applied to selected keyframe</div>
			</div>

			<div className="insp-sec">
				<h4>Material</h4>
				<div className="field">
					<span className="field-lbl">Finish</span>
					<div className="seg">
						<button type="button" className="on">Titanium</button>
						<button type="button">Glass</button>
						<button type="button">Gold</button>
					</div>
				</div>
			</div>

			<div className="insp-sec">
				<h4>Screen recording</h4>
				<div style={{ fontSize: 12, color: "var(--fg-3)", lineHeight: 1.6 }}>
					Drop a video file onto the viewport to map it to the device screen.
				</div>
			</div>
		</>
	);
}

// ─── Camera inspector ──────────────────────────────────────────────────────
function CameraInspector({ values }: { time: number; values: FlatValues }) {
	const px  = (values["position.x"]  ?? 0).toFixed(2);
	const py  = (values["position.y"]  ?? 0).toFixed(2);
	const pz  = (values["position.z"]  ?? 5).toFixed(2);
	const lx  = (values["lookAt.x"]    ?? 0).toFixed(2);
	const ly  = (values["lookAt.y"]    ?? 0).toFixed(2);
	const lz  = (values["lookAt.z"]    ?? 0).toFixed(2);
	const fov = (values["fov"]         ?? 45).toFixed(0);

	return (
		<>
			<div className="insp-sec">
				<h4>Transform</h4>
				<div className="field">
					<span className="field-lbl">Position</span>
					<div className="grp">
						<NumField ax="X" val={px} unit="m" kf />
						<NumField ax="Y" val={py} unit="m" kf />
						<NumField ax="Z" val={pz} unit="m" kf />
					</div>
				</div>
				<div className="field">
					<span className="field-lbl">Look at</span>
					<div className="grp">
						<NumField ax="X" val={lx} />
						<NumField ax="Y" val={ly} />
						<NumField ax="Z" val={lz} />
					</div>
				</div>
			</div>
			<div className="insp-sec">
				<h4>Lens</h4>
				<div className="field">
					<span className="field-lbl">FoV</span>
					<div className="grp"><NumField val={fov} unit="°" kf /></div>
				</div>
			</div>
			<div className="insp-sec">
				<h4>Look at</h4>
				<div className="seg">
					<button type="button" className="on">Device</button>
					<button type="button">Origin</button>
					<button type="button">Free</button>
				</div>
			</div>
		</>
	);
}

// ─── Scene inspector ───────────────────────────────────────────────────────
function SceneInspector({ hdri, background, depthOfField, bloom, onHdriChange, onBackgroundChange, onDepthOfFieldChange, onBloomChange }: {
	hdri: HdriPreset;
	background: string | null;
	depthOfField: boolean;
	bloom: boolean;
	onHdriChange: (h: HdriPreset) => void;
	onBackgroundChange: (b: string | null) => void;
	onDepthOfFieldChange: (v: boolean) => void;
	onBloomChange: (v: boolean) => void;
}) {
	return (
		<>
			<div className="insp-sec">
				<h4>Environment</h4>
				<div className="field">
					<span className="field-lbl">HDRI</span>
					<div className="seg" style={{ flexWrap: "wrap", height: "auto", gap: 2 }}>
						{HDRI_OPTIONS.map(h => (
							<button
								key={h}
								type="button"
								className={hdri === h ? "on" : ""}
								onClick={() => onHdriChange(h)}
								style={{ textTransform: "capitalize" }}
							>
								{h}
							</button>
						))}
					</div>
				</div>
			</div>

			<div className="insp-sec">
				<h4>Background</h4>
				<div className="swatchrow">
					{BG_PRESETS.map((p, i) => (
						<button
							key={i}
							type="button"
							title={p.label}
							className={"swatch" + (background === p.color ? " on" : "")}
							style={{ background: p.style }}
							onClick={() => onBackgroundChange(p.color)}
						/>
					))}
				</div>
			</div>

			<div className="insp-sec">
				<h4>Post-processing</h4>
				<div className="field">
					<span className="field-lbl">Depth of Field</span>
					<label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--fg-2)" }}>
						<input type="checkbox" checked={depthOfField} onChange={e => onDepthOfFieldChange(e.target.checked)} />
					</label>
				</div>
				<div className="field">
					<span className="field-lbl">Bloom</span>
					<label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--fg-2)" }}>
						<input type="checkbox" checked={bloom} onChange={e => onBloomChange(e.target.checked)} />
					</label>
				</div>
			</div>
		</>
	);
}
