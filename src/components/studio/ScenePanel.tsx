import { Icon } from "./Icons";

interface ScenePanelProps {
	selected: string;
	onSelect: (item: string) => void;
	onOpenPresets: () => void;
	deviceType: "phone" | "laptop" | "tablet";
	videoReady: boolean;
	duration: number;
}

const DEVICE_ICON: Record<string, string> = { phone: "phone", laptop: "laptop", tablet: "tablet" };
const DEVICE_NAME: Record<string, string> = {
	phone: "iPhone 15 Pro",
	laptop: "MacBook Pro 14″",
	tablet: "iPad Pro",
};

export function ScenePanel({ selected, onSelect, onOpenPresets, deviceType, videoReady, duration }: ScenePanelProps) {
	return (
		<div className="panel-left">
			<div className="ph">
				<span>Scene</span>
				<div className="ph-acts">
					<button className="ph-icon" title="Add" onClick={onOpenPresets}><Icon name="plus" /></button>
					<button className="ph-icon" title="More"><Icon name="menu" /></button>
				</div>
			</div>

			<div className="tree">
				<div
					className={"tree-row" + (selected === "device" ? " active" : "")}
					onClick={() => onSelect("device")}
				>
					<span className="tree-chev">▾</span>
					<span className="tree-ico"><Icon name={DEVICE_ICON[deviceType]} /></span>
					<span className="tree-name">{DEVICE_NAME[deviceType]}</span>
					<span className="tree-vis"><Icon name="eye" size={12} /></span>
				</div>

				<div
					className={"tree-row indent-1" + (selected === "screen" ? " active" : "")}
					onClick={() => onSelect("screen")}
				>
					<span className="tree-chev" />
					<span className="tree-ico" style={{ color: videoReady ? "var(--accent)" : "var(--fg-4)" }}>●</span>
					<span className="tree-name" style={{ color: videoReady ? undefined : "var(--fg-4)" }}>
						{videoReady ? "Screen recording.mp4" : "Drop video here"}
					</span>
					<span className="tree-vis"><Icon name="eye" size={12} /></span>
				</div>

				<div className="tree-row indent-1 locked">
					<span className="tree-chev" />
					<span className="tree-ico">○</span>
					<span className="tree-name">Body · Material</span>
					<span className="tree-vis"><Icon name="lock" size={12} /></span>
				</div>

				<div
					className={"tree-row" + (selected === "camera" ? " active" : "")}
					onClick={() => onSelect("camera")}
				>
					<span className="tree-chev">▸</span>
					<span className="tree-ico"><Icon name="camera" /></span>
					<span className="tree-name">Camera · Main</span>
					<span className="tree-vis"><Icon name="eye" size={12} /></span>
				</div>

				<div
					className={"tree-row" + (selected === "scene" ? " active" : "")}
					onClick={() => onSelect("scene")}
				>
					<span className="tree-chev">▸</span>
					<span className="tree-ico"><Icon name="sun" /></span>
					<span className="tree-name">Scene · Environment</span>
					<span className="tree-vis"><Icon name="eye" size={12} /></span>
				</div>

				<div className="tree-row locked">
					<span className="tree-chev" />
					<span className="tree-ico"><Icon name="music" /></span>
					<span className="tree-name">Audio · Background</span>
					<span className="tree-vis"><Icon name="lock" size={12} /></span>
				</div>

				<div className="tree-section">Project</div>
				<div className="tree-row">
					<span className="tree-chev" />
					<span className="tree-ico">⏱</span>
					<span className="tree-name">{duration.toFixed(1)}s · 60fps</span>
				</div>
				<div className="tree-row">
					<span className="tree-chev" />
					<span className="tree-ico">⛶</span>
					<span className="tree-name">1920 × 1080</span>
				</div>
			</div>

			<div style={{ padding: 10, borderTop: "1px solid var(--line)" }}>
				<button
					className="btn"
					style={{ width: "100%", justifyContent: "center" }}
					onClick={onOpenPresets}
				>
					<Icon name="gallery" /> Browse devices & scenes
				</button>
			</div>
		</div>
	);
}
