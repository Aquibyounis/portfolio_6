export const sections = ["Home", "About", "Experience", "Skills", "Work", "Lab", "Contact"];
export const companyUrl = "https://cyberwarfare.live";
export const experience = [
    {
        title: "Full-stack Developer",
        dates: "September 2026 to present",
        type: "Full time",
        highlights: [
            "I deployed the redesigned Cyberwarfare.live website to production.",
            "I worked on the sales interface and helped develop a new gift voucher feature.",
        ],
    },
    {
        title: "Developer Intern",
        dates: "February to August 2026",
        type: "Internship",
        highlights: [
            "I redesigned the entire website and built a custom frontend and backend.",
            "I wrote the backend logic for shopping carts, coupons and user profiles, and worked with payment gateways.",
            "I built an AI model that recommends courses based on each user's enrollments and interests.",
        ],
    },
];
export const projects = [
    [
        "Autonomous QA",
        "Streamlit / FastAPI / EC2",
        "My agent turns documentation and HTML into test cases and Selenium code using a ChromaDB retrieval pipeline.",
        "https://github.com/Aquibyounis/OCEANAI_assignment1",
    ],
    [
        "Fresher Nav",
        "Ollama / ChromaDB",
        "A campus assistant for VIT-AP students. I indexed a custom dataset to ground answers in university information.",
        "https://github.com/Aquibyounis/VIT_AP_COMPASS_MODEL2",
    ],
    [
        "Commander NOVA",
        "LangChain / Ollama",
        "A virtual astronaut for exploring space through conversation, with retrieval powered by ChromaDB.",
        "https://github.com/Aquibyounis/VirtualAstronaut",
    ],
    [
        "Smart Notes",
        "Python / Flask",
        "I built the summarization logic with transformer models to condense notes.",
        "https://github.com/Aquibyounis/Smart_Notes_AI",
    ],

    [
        "Peanut 2.0",
        "LangGraph / MCP / Google Cloud",
        "A multi-agent RAG system with memory and custom tools.",
    ],
    [
        "Weather Detection",
        "YOLOv8 / Python / Google Colab",
        "I trained and fine-tuned YOLOv8 to classify weather conditions in images.",
        "https://drive.google.com/drive/folders/12Hhw37UvApFXi1A5-Z6bDI8NH2ZUJyq5",
    ],
    [
        "ShopEZ",
        "React / Node.js / Express / MongoDB",
        "A full-stack shopping app built with my SmartBridge team.",
        "https://github.com/Aquibyounis/Shop-EZ",
    ],
];
export const skills = {
    "AI & data": "Python, NumPy, Pandas, Machine Learning, Deep Learning, NLP, Hugging Face",
    Agents: "RAG, LangChain, LangGraph, n8n, ChromaDB, FAISS, Ollama",
    Web: "React.js, Node.js, Express.js, MongoDB, HTML, CSS, REST API, FastAPI",
    "Cloud & tools": "AWS EC2, S3, IAM, Git, GitHub, Jupyter Notebook, Google Colab, Java, MySQL",
};
export const social = {
    GitHub: "https://github.com/Aquibyounis",
    LinkedIn: "https://www.linkedin.com/in/aquib-younis-pula-6b205b275/",
    Threads: "https://www.threads.net/@code.pixelsx",
    Instagram: "https://www.instagram.com/code.pixelsx/",
    YouTube: "https://www.youtube.com/channel/UCynAxHTTMS9zdGxY8tZkaQg",
    LeetCode: "https://leetcode.com/u/aquibyounis1/",
    Telegram: "https://t.me/codepixelsx",
};
export const notes = [
    "A Streamlit interface sends documents and HTML through FastAPI. The pipeline retrieves context and generates tests for the page. I hosted it on AWS EC2.",
    "Campus information changes often. I used a custom vector dataset so the assistant can retrieve information without retraining a language model.",
    "I combined LangChain with a local model running through Ollama to explore what a conversational space assistant could do.",
    "I focused on the summarization step, using a transformer model from Hugging Face to turn longer passages into shorter notes.",

    "In development. I am building a custom MCP integration so agents can use tools and share context.",
    "I used Google Colab to run the training pipeline in Python.",
    "I built the React interface and helped connect the Express backend to MongoDB.",
];
export const campusSteps = [
    [
        "The problem",
        "New students have to find their way around campus and learn unfamiliar university procedures.",
    ],
    [
        "The idea",
        "We designed a chat assistant for VIT-AP students to ask campus questions in their own words.",
    ],
    ["The goal", "Students could look up day-to-day information in one conversation."],
    ["First approach", "We considered fine-tuning and deploying a language model on university information."],
    ["The constraint", "Every campus update could mean another costly round of training."],
    [
        "Our decision",
        "We used retrieval to keep campus information current and compared Llama 3.2 with Mistral to choose a model.",
    ],
];
export const metrics = [
    ["Average latency (s)", "13.7", "26.1"],
    ["Average output tokens", "70", "83"],
    ["Relevance", "3.7", "4.6"],
    ["Fluency", "3.4", "4.0"],
    ["Completeness", "3.9", "4.8"],
];
export const collections = [
    {
        path: "/projects",
        title: "Projects",
        unit: "project",
        entries: projects.map(([name, stack, description, url], i) => [
            name,
            stack,
            description,
            notes[i],
            url,
        ]),
    },
    {
        path: "/research",
        title: "Research papers",
        unit: "paper",
        entries: [
            [
                "Campus RAG",
                "CONFLUENCE 2026 / Amity University, Noida",
                "LLaMA vs Mistral: A Comparative Evaluation for a University Fresher Information Chatbot",
                "New students need current campus information. We used retrieval to update answers without repeatedly fine-tuning the model. Llama 3.2 responded faster, while Mistral scored higher on relevance, fluency and completeness.",
            ],
        ],
    },
    {
        path: "/certificates",
        title: "Certificates",
        unit: "credential",
        entries: [
            [
                "Generative AI Professional",
                "Oracle Cloud Infrastructure",
                "2025 certificate of recognition",
                "oracle_gen_ai",
            ],
            [
                "MERN Full Stack",
                "SmartInternz",
                "Full Stack Developer externship, June to August 2024",
                "smartbridge_mern_externship",
            ],
            ["MongoDB", "MongoDB University", "Learning path completion, August 2024", "smartbridge_mongodb"],
            [
                "Team Project Lead",
                "SmartInternz",
                "ShopEZ e-commerce project, August 2024",
                "smartbridge_project_completion",
            ],
            ["Cloud Architecting", "AWS Academy", "Cloud architecture badge", "aws_cloud_architecture_badge"],
            [
                "Generative AI Badge",
                "Oracle Cloud Infrastructure",
                "2025 Certified Professional badge",
                "oracle_gen_ai_badge",
            ],
            ["Cloud Foundations", "AWS Academy", "Cloud foundations badge", "aws_cloud_foundations_badge"],
        ],
    },
    {
        path: "/hackathons",
        title: "Hackathons",
        unit: "hackathon",
        entries: [
            [
                "AI Hackathon",
                "Supervity AI / 2026",
                "Where ideas meet intelligence",
                "I created AI sales call analyst for Health care which will be added in calls or meetings. I created this with python and integrated with N8N for reporting the analysed data via Telegram personal chat.",
                "I participated in the AI Hackathon on January 3 and 4, 2026 at Vignan's Foundation for Science, Technology & Research.",
            ],
        ],
    },
];
export const fieldNotes = {
    "Campus RAG": [
        "Student asks",
        "Retrieve",
        "Compare",
        "We ran Llama 3.2 and Mistral locally through Ollama, keeping the context window, vector database and system prompt identical.",
        "I presented this study at the 16th International Conference on Cloud Computing, Data Science & Engineering at Amity University, Noida, in January 2026.",
    ],
    "AI Hackathon": [
        "Python Guru",
        "Supervity",
        "Vignan's",
        "Vignan's Foundation for Science, Technology & Research hosted the two-day event.",
        "Python Guru, Supervity and Vignan's recognized my participation in the 2026 AI Hackathon.",
    ],
};
export const education = [
    ["B.Tech in Computer Science", "Vellore Institute of Technology, Amaravati", "8.8 / 10 CGPA"],
    ["Intermediate", "Sri Chaitanya Boys Junior College", "90.3%"],
    ["High school", "Sri Chaitanya High Schools", "10 CGPA"],
];
