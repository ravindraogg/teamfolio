/**
 * Supported tech stack icon names and mapping utilities.
 * Extracted from tech-stack-icons library for reusability.
 */

export const SUPPORTED_ICONS = new Set([
  "11ty", "adobe", "adobefirefly", "adobeicon", "adobeillustrator", "ae", "affinity", "affinitydesigner", "affinityphoto", "affinitypublisher", "ai21labsai", "ai2ai", "ai360", "aihubmix", "aimass", "aionlabs", "airtable", "aistudio", "alacritty", "algolia", "algorand", "alibabacloud", "alpinejs", "amp", "amplitude", "amznwebserv", "analytics", "android", "angular", "angular17", "animaapp", "antd", "antgroup", "anthropic", "antigravity", "anyscale", "apache", "appwrite", "arc", "arceeai", "asana", "assemblyai", "astro", "atlassian", "atom", "augment", "auth0", "automatic", "avajs", "aws", "axiom", "axm", "axure", "aya", "azure", "azureai", "baaiai", "babel", "backbonejs", "baichuan", "baidu", "baiducloud", "baseui", "bash", "bedrock", "bilibiliai", "bing", "biomejs", "bitbucket", "bitnami", "blitz", "blueprintjs", "bolt", "bootstrap4", "bootstrap5", "brave", "brunch", "builder", "buildship", "bulmaui", "bunjs", "bytedance", "c#", "c++", "cakephp", "canva", "cassandradb", "centml", "cerebras", "chakraui", "chatglm", "chrome", "chromium", "circleci", "civitai", "claude", "clerk", "clickhouse", "clickup", "cline", "clojure", "cloudflare", "cloudinary", "codefresh", "codegeex", "codeigniter", "coderabbit", "cogvideo", "cogview", "colab", "comfyui", "commanda", "commandai", "convex", "copilotgithub", "copilotms", "coqui", "crewai", "crusoe", "crystal", "csharp", "css3", "cursor", "cypress", "dalle", "dart", "datadog", "dbrx", "deepcogitoai", "deepinfra", "deepmind", "deepseek", "deno", "digitalocean", "django", "dlang", "doc2x", "docker", "docsearch", "docusaurus", "dojo", "doubao", "dovetail", "dphnAIai", "drizzle", "ec2", "edge", "elastic", "electron", "elementui", "elevenlabsai", "elixir", "ember", "erlang", "esbuild", "eslint", "essentialaiai", "exa", "expo", "expressjs", "fabricjs", "fastgpt", "faunadb", "featherless", "figma", "firebase", "firefly", "firefox", "fireworks", "fishaudioai", "flask", "flutter", "flutterflow", "fluxai", "flyio", "framer", "gatsby", "gcloud", "gemini", "gimp", "git", "github", "githubactions", "gitlab", "gitter", "go", "godot", "google", "googleai", "googleauth", "googlechrome", "googledrive", "googlepal", "gradio", "grafana", "graphql", "grpc", "gsap", "hadoop", "hami", "hadoop", "handlebarsjs", "hardhat", "haskell", "haxe", "hdf5", "helmet", "heroku", "highlightjs", "hive", "hono", "html5", "htmx", "huggingface", "hygraph", "hyper", "i18next", "ibm", "ibmcloud", "ifttt", "illlustrator", "imagemagick", "imgix", "imessage", "inertiajs", "infura", "ink", "inkscape", "insomnia", "intelephense", "intercom", "internetexplorer", "invision", "ionic", "istanbul", "jaeger", "jamstack", "janus", "jasmine", "java", "javascript", "jekyll", "jenkins", "jest", "jetbrains", "jira", "jquery", "json", "julia", "jupyter", "kafka", "kaggle", "kali", "karma", "kotlin", "kraken", "ktor", "kubernetes", "lambda", "langchain", "languagetool", "laravel", "latex", "leaflet", "less", "libreoffice", "lightning", "linkedin", "linux", "lit", "litmus", "llama", "lodash", "logstash", "looker", "lua", "lucide", "lunacy", "lunrjs", "lxc", "macos", "mage", "magento", "mailchimp", "mailgun", "manjaro", "mapbox", "mariadb", "markdown", "materialui", "matlab", "matomo", "mattermost", "mdx", "mediawiki", "meilisearch", "memcached", "mercurial", "merd", "meson", "meteor", "microsoft", "milanote", "milvus", "mindsdb", "minio", "mint", "miro", "mistral", "mitsubishi", "mixpanel", "mlflow", "mobx", "modx", "moleculer", "mongodb", "monkeyc", "monorepo", "moodle", "moonrepo", "morrisjs", "moscow", "motion", "motorola", "mozilla", "mqtt", "msazure", "msdos", "msgraph", "msi", "mssql", "mstest", "mui", "multiavatar", "mumbai", "mumble", "musescore", "mysql", "n8n", "nanostores", "naver", "ncloud", "ndb", "neat", "nebula", "neil", "neko", "neon", "nestjs", "netflix", "netlify", "nette", "networkx", "nextjs", "nginx", "ngrx", "nhost", "nim", "nitro", "nixos", "nodejs", "nodemon", "nomad", "notion", "nova", "npm", "nrwl", "nubank", "nuclio", "numpy", "nuxt", "nx", "nzxt", "oauth", "object", "obsidian", "ocaml", "octane", "octave", "octobercms", "odata", "odin", "odoo", "ohm", "okta", "olark", "olympus", "om", "omega", "ondrej", "onedrive", "onepassword", "onsen", "ookla", "openai", "opencart", "opencl", "opencollective", "openconnect", "opencv", "opengl", "openid", "openjdk", "openjs", "openlayers", "openmpi", "openshift", "openssl", "openstack", "opentelemetry", "opentofu", "openvidu", "openvpn", "opera", "oracle", "oracledb", "orange", "orchid", "oracle", "oraclecloud", "oracledb", "oraclejet", "oraclelinux", "oraclevm", "oraclexe", "oraclexml", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery", "oraclexquery"
]);

export const getIconName = (tech: string): string => {
  const normalized = tech.toLowerCase().trim();
  switch (normalized) {
    case 'next.js':
    case 'nextjs':
      return 'nextjs';
    case 'vue.js':
    case 'vuejs':
      return 'vuejs';
    case 'three.js':
    case 'threejs':
      return 'threejs';
    case 'node.js':
    case 'nodejs':
      return 'nodejs';
    case 'tailwind css':
    case 'tailwindcss':
      return 'tailwindcss';
    case 'postgressql':
    case 'postgresql':
    case 'postgres':
      return 'postgresql';
    case 'svelte':
      return 'sveltejs';
    case 'express':
    case 'express.js':
      return 'expressjs';
    default:
      return normalized.replace(/[^a-z0-9]/g, '');
  }
};
