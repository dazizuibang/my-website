const STORAGE_KEY = "short-drama-studio-projects-v1";

const state = {
  apiAvailable: false,
  projects: [],
  currentGeneration: null,
  currentEvaluation: null,
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function toast(message) {
  const node = $("#toast");
  node.textContent = message;
  node.classList.add("show");
  window.setTimeout(() => node.classList.remove("show"), 2600);
}

async function api(path, options = {}) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(path.replace(/^\//, ""), {
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      ...options,
    });
    const type = response.headers.get("content-type") || "";
    if (!type.includes("application/json")) throw new Error("非JSON响应");
    const body = await response.json();
    if (!response.ok) throw new Error(body.error || "请求失败");
    return body;
  } finally {
    window.clearTimeout(timer);
  }
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function clamp(value, min, max, fallback) {
  const number = Number.parseInt(value, 10);
  if (Number.isNaN(number)) return fallback;
  return Math.max(min, Math.min(max, number));
}

function localGenerate(payload) {
  const title = payload.title?.trim() || "未命名爆款短剧";
  const premise = payload.premise?.trim() || "一个被低估的主角在强压情境下反杀翻盘。";
  const genre = payload.genre || "都市逆袭";
  const audience = payload.audience || "24-40岁女性用户";
  const episodes = clamp(payload.episodes, 12, 120, 36);
  const minutes = clamp(payload.minutes, 1, 5, 2);
  const tone = payload.tone || "强钩子、高反转、情绪浓度高";
  const mustHave = payload.mustHave || "身份差、误会、复仇、情感拉扯";
  const budget = payload.budget || "中低成本，可棚拍";
  const platform = payload.platform || "抖音/快手/小红书";

  const characters = [
    { name: "林知夏", role: "隐忍型女主", arc: "从被轻视到掌控规则" },
    { name: "顾承砚", role: "高压关系男主", arc: "从误判到下注女主" },
    { name: "沈曼宁", role: "显性反派", arc: "不断升级羞辱与抢夺" },
    { name: "周启明", role: "利益型前任", arc: "利用女主失败后反被清算" },
  ];
  const beats = [
    "3秒内抛出不可逆羞辱或危机",
    "30秒内让主角被迫做出选择",
    "每集结尾放置身份揭露、关系误判或利益翻盘",
    "每6集完成一次阶段性胜利，同时埋下更高层级对手",
    "终局用情感兑现与价值反杀双收束",
  ];
  const hooks = ["羞辱", "误会", "救场", "反杀", "证据", "竞标", "身世", "背叛", "互保", "逼宫", "摊牌", "终局"];
  const episodeCards = Array.from({ length: Math.min(episodes, 12) }, (_, index) => {
    const hook = hooks[index % hooks.length];
    return {
      episode: index + 1,
      title: `第${index + 1}集：${hook}后的一次翻盘`,
      coldOpen: `${hook}事件在开场直接爆发，女主被推到所有人面前承受压力。`,
      turn: "女主抓住对方逻辑漏洞，以更大的利益或情感筹码反制。",
      cliffhanger: "关键证据只露出一半，更高身份的人在门外听见最后一句。",
    };
  });

  const script = `# 《${title}》S级短剧初稿

## 项目定位
- 类型：${genre}
- 目标用户：${audience}
- 平台：${platform}
- 单集时长：${minutes}分钟
- 集数规划：${episodes}集
- 情绪基调：${tone}
- 必备元素：${mustHave}
- 制作成本：${budget}

## 一句话钩子
${premise}

## 爆款结构
1. 开场先给强羞辱、强损失或强误判，让用户立刻站队。
2. 主角每一集只赢一点点，但每次赢都留下更大的麻烦。
3. 关系线和事业线交叉推进，避免只靠吵架制造信息量。
4. 每集结尾必须让用户想知道“身份会不会暴露”或“下一秒谁会站出来”。

## 前三集正文示例

### 第1集：当众退婚
【场景】酒店宴会厅，订婚宴。

沈曼宁把一份假账单摔到林知夏面前：“你这种人，也配嫁进顾家？”

林知夏没有解释，只看向周启明：“这份账单，是你三小时前从我电脑里拷走的吧？”

周启明脸色一变。顾承砚第一次抬眼。

林知夏打开投屏，屏幕上出现隐藏水印。全场安静。

【集尾钩子】顾承砚低声说：“你到底是谁？”

### 第2集：假账背后的真债
林知夏被逼签离职书。她当场提出一个条件：给她24小时，她能追回公司最难收的一笔坏账。

所有人哄笑。只有顾承砚把车钥匙推给她：“我等你输。”

林知夏到债务人公司，却发现对方早就被沈曼宁买通。

【集尾钩子】她拨通一个从未公开的号码：“老师，帮我查一份海外股权。”

### 第3集：她不是来求人的
债务人准备羞辱林知夏，直播间已经打开。林知夏反手拿出对方偷税证据。

对方跪下求她关直播。林知夏只说：“钱到账，镜头自然黑。”

顾承砚在车里看完整段直播，第一次笑了。

【集尾钩子】沈曼宁收到照片：林知夏和顾承砚同车离开。

## 关键角色
${JSON.stringify(characters, null, 2)}

## 分集钩子
${episodeCards.map((item) => `- ${item.title}：${item.coldOpen}${item.cliffhanger}`).join("\n")}

## 节奏控制
${beats.map((beat) => `- ${beat}`).join("\n")}

## 制作建议
- 场景压缩在宴会厅、办公室、车内、走廊、家中五类核心空间。
- 服化强调身份差：女主前期素净，翻盘节点加入利落剪裁。
- 每集至少保留一个可剪成15秒短视频的高爽点。`;

  return { provider: state.apiAvailable ? "api-fallback" : "static-rules", title, logline: premise, characters, beats, episodes: episodeCards, script };
}

function metricScore(script, payload = {}) {
  const text = script.trim();
  const lines = text.split(/\n+/).filter(Boolean);
  const hookWords = ["反转", "羞辱", "复仇", "离婚", "重生", "误会", "身份", "打脸", "逆袭", "总裁", "证据", "直播"];
  const emotionWords = ["哭", "怒", "恨", "爱", "疼", "跪", "求", "死", "疯", "骗", "背叛", "心软"];
  const conflictWords = ["但是", "却", "突然", "没想到", "原来", "否则", "威胁", "逼", "抢", "夺"];
  const countHits = (words) => words.reduce((sum, word) => sum + (text.match(new RegExp(word, "g")) || []).length, 0);
  const hookHits = countHits(hookWords);
  const emotionHits = countHits(emotionWords);
  const conflictHits = countHits(conflictWords);
  const cliffHits = (text.match(/集尾|钩子|悬念|下一秒|门外|电话|照片|证据/g) || []).length;
  const scale = (value, target) => Math.max(45, Math.min(96, Math.round(45 + Math.min(value / target, 1) * 51)));
  const dimensions = {
    hook: scale(hookHits + cliffHits * 1.6, 18),
    emotion: scale(emotionHits + conflictHits * 0.8, 24),
    structure: scale(lines.length / 2 + cliffHits * 2, 32),
    market: scale(hookHits + emotionHits + String(payload.target || "").length / 3, 30),
    production: Math.max(58, Math.min(94, 92 - Math.max(0, text.length - 9000) / 220)),
    originality: Math.max(60, Math.min(92, 76 + hookWords.filter((word) => text.includes(word)).length * 2)),
  };
  const score = Math.round(
    dimensions.hook * 0.24 +
      dimensions.emotion * 0.2 +
      dimensions.structure * 0.18 +
      dimensions.market * 0.16 +
      dimensions.production * 0.12 +
      dimensions.originality * 0.1,
  );
  const grade = score >= 88 ? "S" : score >= 78 ? "A" : score >= 66 ? "B" : "C";
  const diagnosis = [];
  if (dimensions.hook < 78) diagnosis.push("前3秒钩子和集尾悬念还不够密，需要把羞辱、损失或身份误判提前。");
  if (dimensions.emotion < 78) diagnosis.push("情绪词和关系压力偏弱，可以增加背叛、误会、求而不得、被迫选择。");
  if (dimensions.structure < 76) diagnosis.push("分集节奏不够清晰，建议每集固定“开场冲突-中段反制-结尾钩子”。");
  if (dimensions.production < 76) diagnosis.push("文本规模或场景可能拉高成本，建议压缩主要场景和群演需求。");
  if (!diagnosis.length) diagnosis.push("整体商业元素完整，下一步重点做台词锋利度和每集15秒切片点。");
  return {
    provider: state.apiAvailable ? "api-fallback" : "static-rules",
    score,
    grade,
    dimensions,
    diagnosis,
    rewritePlan: [
      "把第一集开场改成不可撤销的公开羞辱或合同危机。",
      "每集结尾增加一个具体视觉物件：照片、录音、转账、门外人影。",
      "每6集设置一次阶段性反杀，反杀后立刻抬高对手层级。",
      "让男女主关系线承载利益互保，不只靠误会拉扯。",
    ],
    marketTags: ["强钩子", "女性向", "逆袭", "打脸", "中低成本可拍"],
  };
}

function localEvaluate(payload) {
  if (!payload.script?.trim()) return { error: "请先输入剧本内容。" };
  return metricScore(payload.script, payload);
}

function setBusy(button, busyText) {
  const original = button.textContent;
  button.disabled = true;
  button.textContent = busyText;
  return () => {
    button.disabled = false;
    button.textContent = original;
  };
}

function updateStats() {
  $("#statProjects").textContent = state.projects.length;
  const evaluated = state.projects.filter((item) => item.evaluation);
  const sCount = evaluated.filter((item) => item.evaluation.grade === "S").length;
  $("#statSRate").textContent = evaluated.length ? `${Math.round((sCount / evaluated.length) * 100)}%` : "0%";
}

function renderProjects() {
  const list = $("#projectList");
  updateStats();
  if (!state.projects.length) {
    list.innerHTML = `<div class="project-card"><h3>还没有保存项目</h3><p>在创作台生成剧本后点击保存，项目会出现在这里。</p></div>`;
    return;
  }
  list.innerHTML = state.projects
    .map((project) => {
      const grade = project.evaluation?.grade ? `评分 ${project.evaluation.grade} / ${project.evaluation.score}` : "未评分";
      const tags = project.evaluation?.marketTags || ["剧本稿", project.provider || "local"];
      return `
        <article class="project-card">
          <header>
            <h3>${escapeHtml(project.title || "未命名项目")}</h3>
            <span class="tag">${escapeHtml(grade)}</span>
          </header>
          <p>${escapeHtml(project.logline || "暂无一句话钩子")}</p>
          <div class="tags">${tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
          <div class="button-row">
            <button class="ghost" type="button" data-load="${project.id}">载入</button>
            <button class="ghost" type="button" data-download="${project.id}">导出</button>
            <button class="danger" type="button" data-delete="${project.id}">删除</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function downloadText(filename, content) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function projectMarkdown(project) {
  const evaluation = project.evaluation
    ? `\n\n## S级评估\n- 等级：${project.evaluation.grade}\n- 总分：${project.evaluation.score}\n\n### 诊断\n${(project.evaluation.diagnosis || [])
        .map((item) => `- ${item}`)
        .join("\n")}\n\n### 改稿动作\n${(project.evaluation.rewritePlan || []).map((item) => `- ${item}`).join("\n")}\n`
    : "";
  return `${project.script || ""}${evaluation}`;
}

async function saveProjects() {
  if (state.apiAvailable) {
    try {
      await api("/api/projects", { method: "POST", body: JSON.stringify({ projects: state.projects }) });
    } catch {
      state.apiAvailable = false;
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.projects));
  renderProjects();
}

function scoreLabels(key) {
  return {
    hook: "开场钩子",
    emotion: "情绪浓度",
    structure: "分集结构",
    market: "市场匹配",
    production: "制作可行",
    originality: "差异化",
  }[key] || key;
}

function renderEvaluation(result) {
  $("#scoreGrade").textContent = result.grade || "-";
  $("#scoreValue").textContent = result.score ? `${Math.round(result.score)} 分` : "待评分";
  $("#scoreProvider").textContent = result.provider === "openai" ? "OpenAI 评审" : "本地规则评审";
  const dimensions = result.dimensions || {};
  $("#scoreBars").innerHTML = Object.entries(dimensions)
    .map(
      ([key, value]) => `
      <div class="bar">
        <span>${scoreLabels(key)}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${Number(value) || 0}%"></div></div>
        <strong>${Math.round(Number(value) || 0)}</strong>
      </div>
    `,
    )
    .join("");
  $("#diagnosisList").innerHTML = (result.diagnosis || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  $("#rewriteList").innerHTML = (result.rewritePlan || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

async function initHealth() {
  try {
    const health = await api("/api/health");
    state.apiAvailable = true;
    $("#apiStatus").classList.toggle("ok", health.aiConfigured);
    $("#apiText").textContent = health.aiConfigured ? `AI已接入：${health.model}` : "本地规则引擎";
  } catch {
    state.apiAvailable = false;
    $("#apiStatus").classList.add("ok");
    $("#apiText").textContent = "静态托管模式";
  }
}

async function initProjects() {
  try {
    if (state.apiAvailable) state.projects = await api("/api/projects");
    if (!state.projects.length) state.projects = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    state.projects = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  }
  renderProjects();
}

function switchView(id) {
  $$(".view").forEach((node) => node.classList.toggle("active", node.id === id));
  $$(".nav-item").forEach((node) => node.classList.toggle("active", node.dataset.view === id));
  $("#viewTitle").textContent = { studio: "创作台", evaluate: "S级评估", library: "项目库" }[id];
}

function bindEvents() {
  $$(".nav-item").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view)));

  $("#generateForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const done = setBusy(event.submitter, "生成中");
    try {
      let result;
      const payload = formData(event.currentTarget);
      if (state.apiAvailable) {
        try {
          result = await api("/api/generate", { method: "POST", body: JSON.stringify(payload) });
        } catch {
          state.apiAvailable = false;
        }
      }
      result ||= localGenerate(payload);
      state.currentGeneration = result;
      $("#scriptOutput").textContent = result.script || result.raw || JSON.stringify(result, null, 2);
      $("#generationMeta").textContent = `${result.provider === "openai" ? "OpenAI生成" : "本地规则生成"} · ${result.title || "未命名项目"}`;
      $("#evaluateScript").value = $("#scriptOutput").textContent;
      toast("剧本已生成");
    } catch (error) {
      toast(error.message);
    } finally {
      done();
    }
  });

  $("#saveProject").addEventListener("click", async () => {
    if (!state.currentGeneration) {
      toast("先生成一个剧本");
      return;
    }
    const existingIndex = state.projects.findIndex((item) => item.id === state.currentGeneration.id);
    const project = {
      id: state.currentGeneration.id || crypto.randomUUID(),
      title: state.currentGeneration.title,
      logline: state.currentGeneration.logline,
      provider: state.currentGeneration.provider,
      script: $("#scriptOutput").textContent,
      generation: state.currentGeneration,
      evaluation: state.currentEvaluation,
      updatedAt: new Date().toISOString(),
    };
    if (existingIndex >= 0) state.projects[existingIndex] = project;
    else state.projects.unshift(project);
    state.currentGeneration.id = project.id;
    await saveProjects();
    toast("已保存到项目库");
  });

  $("#exportScript").addEventListener("click", () => {
    const text = $("#scriptOutput").textContent.trim();
    if (!text) {
      toast("没有可导出的剧本");
      return;
    }
    downloadText("短剧剧本.md", text);
  });

  $("#useCurrentScript").addEventListener("click", () => {
    $("#evaluateScript").value = $("#scriptOutput").textContent;
    toast("已填入当前生成稿");
  });

  $("#evaluateForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const done = setBusy(event.submitter, "评分中");
    try {
      let result;
      const payload = formData(event.currentTarget);
      if (state.apiAvailable) {
        try {
          result = await api("/api/evaluate", { method: "POST", body: JSON.stringify(payload) });
        } catch {
          state.apiAvailable = false;
        }
      }
      result ||= localEvaluate(payload);
      if (result.error) throw new Error(result.error);
      state.currentEvaluation = result;
      renderEvaluation(result);
      toast("评估完成");
    } catch (error) {
      toast(error.message);
    } finally {
      done();
    }
  });

  $("#projectList").addEventListener("click", async (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const id = button.dataset.load || button.dataset.download || button.dataset.delete;
    const project = state.projects.find((item) => item.id === id);
    if (!project) return;
    if (button.dataset.load) {
      state.currentGeneration = project.generation || project;
      state.currentEvaluation = project.evaluation || null;
      $("#scriptOutput").textContent = project.script || "";
      $("#evaluateScript").value = project.script || "";
      if (project.evaluation) renderEvaluation(project.evaluation);
      switchView("studio");
      toast("项目已载入");
    }
    if (button.dataset.download) downloadText(`${project.title || "短剧项目"}.md`, projectMarkdown(project));
    if (button.dataset.delete) {
      state.projects = state.projects.filter((item) => item.id !== id);
      await saveProjects();
      toast("已删除项目");
    }
  });

  $("#clearProjects").addEventListener("click", async () => {
    state.projects = [];
    await saveProjects();
    toast("项目库已清空");
  });
}

async function init() {
  bindEvents();
  await initHealth();
  await initProjects();
}

init();
