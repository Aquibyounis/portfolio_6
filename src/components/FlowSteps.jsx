import { ArrowRight } from "lucide-react";
export default function FlowSteps({ steps }) {
    return (
        <ol className="flow-steps">
            {steps.map(([Icon, label], i) => (
                <li key={label} style={{ "--delay": i * 180 + "ms" }}>
                    {i > 0 && <ArrowRight className="connector" size={16} />}
                    <Icon size={26} strokeWidth={1.5} />
                    {label}
                </li>
            ))}
        </ol>
    );
}
