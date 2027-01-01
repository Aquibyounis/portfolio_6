import {
    siLanggraph,
    siN8n,
    siOllama,
    siReact,
    siExpress,
    siFastapi,
    siGit,
    siGithub,
    siGooglecolab,
} from "simple-icons";
import { BrainCircuit, Network, Languages, BookOpenText, ScanSearch, Cable } from "lucide-react";
const artwork = {
    Python: "python",
    NumPy: "numpy",
    Pandas: "pandas-icon",
    "Hugging Face": "hugging-face-icon",
    ChromaDB: "chroma",
    "AWS EC2": "aws-ec2",
    S3: "aws-s3",
    IAM: "aws-iam",
    Java: "java",
    MySQL: "mysql",
    "Jupyter Notebook": "jupyter",
    "Node.js": "nodejs-icon",
    MongoDB: "mongodb-icon",
    HTML: "html-5",
    CSS: "css-3",
    LangChain: "langchain-icon",
};
const assets = import.meta.glob("../assets/logos/*.svg", { eager: true, import: "default" });
const logos = {
    LangGraph: siLanggraph,
    n8n: siN8n,
    Ollama: siOllama,
    "React.js": siReact,
    "Express.js": siExpress,
    FastAPI: siFastapi,
    Git: siGit,
    GitHub: siGithub,
    "Google Colab": siGooglecolab,
};
const concepts = {
    "Machine Learning": BrainCircuit,
    "Deep Learning": Network,
    NLP: Languages,
    RAG: BookOpenText,
    FAISS: ScanSearch,
    "REST API": Cable,
};
export default function SkillIcon({ name }) {
    const Icon = concepts[name];
    const file = artwork[name];
    if (file)
        return (
            <svg viewBox="0 0 48 48" aria-hidden="true">
                <image width="48" height="48" href={assets["../assets/logos/" + file + ".svg"]} />
            </svg>
        );
    return Icon ? (
        <Icon aria-hidden="true" />
    ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true" fill={"#" + logos[name].hex}>
            <path d={logos[name].path} />
        </svg>
    );
}
