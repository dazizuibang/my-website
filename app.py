from __future__ import annotations

import json
import os
import re
import time
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parent
STATIC_DIR = ROOT / "static"
DATA_DIR = ROOT / "data"
PROJECTS_FILE = DATA_DIR / "projects.json"


def ensure_data_file() -> None:
    DATA_DIR.mkdir(exist_ok=True)
    if not PROJECTS_FILE.exists():
        PROJECTS_FILE.write_text("[]", encoding="utf-8")


def read_json(path: Path, default: Any) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return default


def write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


def slug_time() -> str:
    return time.strftime("%Y%m%d-%H%M%S")


def clean_text(value: Any, fallback: str = "") -> str:
    if value is None:
        return fallback
    return str(value).strip()


def clamp_int(value: Any, low: int, high: int, fallback: int) -> int:
    try:
        return max(low, min(high, int(value)))
    except (TypeError, ValueError):
        return fallback


def local_generate(payload: dict[str, Any]) -> dict[str, Any]:
    title = clean_text(payload.get("title"), "未命名爆款短剧")
    premise = clean_text(payload.get("premise"), "一个被低估的主角在强压情境下反杀翻盘。")
    genre = clean_text(payload.get("genre"), "都市逆袭")
    audience = clean_text(payload.get("audience"), "24-40岁女性用户")
    episodes = clamp_int(payload.get("episodes"), 12, 120, 36)
    minutes = clamp_int(payload.get("minutes"), 1, 5, 2)
    tone = clean_text(payload.get("tone"), "强钩子、高反转、情绪浓度高")
    must_have = clean_text(payload.get("mustHave"), "身份差、误会、复仇、情感拉扯")
    budget = clean_text(payload.get("budget"), "中低成本，可棚拍")
    platform = clean_text(payload.get("platform"), "抖音/快手/小红书")

    beats = [
        "3秒内抛出不可逆羞辱或危机",
        "30秒内让主角被迫做出选择",
        "每集结尾放置身份揭露、关系误判或利益翻盘",
        "每6集完成一次阶段性胜利，同时埋下更高层级对手",
        "终局用情感兑现与价值反杀双收束",
    ]
    characters = [
        {"name": "林知夏", "role": "隐忍型女主", "arc": "从被轻视到掌控规则"},
        {"name": "顾承砚", "role": "高压关系男主", "arc": "从误判到下注女主"},
        {"name": "沈曼宁", "role": "显性反派", "arc": "不断升级羞辱与抢夺"},
        {"name": "周启明", "role": "利益型前任", "arc": "利用女主失败后反被清算"},
    ]

    episode_count = min(episodes, 12)
    episode_cards = []
    hooks = ["羞辱", "误会", "救场", "反杀", "证据", "竞标", "身世", "背叛", "互保", "逼宫", "摊牌", "终局"]
    for index in range(1, episode_count + 1):
        hook = hooks[(index - 1) % len(hooks)]
        episode_cards.append(
            {
                "episode": index,
                "title": f"第{index}集：{hook}后的一次翻盘",
                "coldOpen": f"{hook}事件在开场直接爆发，女主被推到所有人面前承受压力。",
                "turn": "女主抓住对方逻辑漏洞，以更大的利益或情感筹码反制。",
                "cliffhanger": "关键证据只露出一半，更高身份的人在门外听见最后一句。",
            }
        )

    sample_script = f"""# 《{title}》S级短剧初稿

## 项目定位
- 类型：{genre}
- 目标用户：{audience}
- 平台：{platform}
- 单集时长：{minutes}分钟
- 集数规划：{episodes}集
- 情绪基调：{tone}
- 必备元素：{must_have}
- 制作成本：{budget}

## 一句话钩子
{premise}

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
{json.dumps(characters, ensure_ascii=False, indent=2)}

## 节奏控制
{chr(10).join(f"- {beat}" for beat in beats)}

## 制作建议
- 场景压缩在宴会厅、办公室、车内、走廊、家中五类核心空间。
- 服化强调身份差：女主前期素净，翻盘节点加入利落剪裁。
- 每集至少保留一个可剪成15秒短视频的高爽点。
"""

    return {
        "provider": "local-rules",
        "title": title,
        "logline": premise,
        "characters": characters,
        "beats": beats,
        "episodes": episode_cards,
        "script": sample_script,
    }


def metric_score(script: str, payload: dict[str, Any]) -> dict[str, Any]:
    text = script.strip()
    length = len(text)
    lines = [line for line in re.split(r"\n+", text) if line.strip()]
    hook_words = ["反转", "羞辱", "复仇", "离婚", "重生", "误会", "身份", "打脸", "逆袭", "总裁", "证据", "直播"]
    emotion_words = ["哭", "怒", "恨", "爱", "疼", "跪", "求", "死", "疯", "骗", "背叛", "心软"]
    conflict_words = ["但是", "却", "突然", "没想到", "原来", "否则", "威胁", "逼", "抢", "夺"]
    hook_hits = sum(text.count(word) for word in hook_words)
    emotion_hits = sum(text.count(word) for word in emotion_words)
    conflict_hits = sum(text.count(word) for word in conflict_words)
    cliff_hits = len(re.findall(r"(集尾|钩子|悬念|下一秒|门外|电话|照片|证据)", text))

    def scale(value: float, target: float) -> int:
        return max(45, min(96, round(45 + min(value / target, 1.0) * 51)))

    dimensions = {
        "hook": scale(hook_hits + cliff_hits * 1.6, 18),
        "emotion": scale(emotion_hits + conflict_hits * 0.8, 24),
        "structure": scale(len(lines) / 2 + cliff_hits * 2, 32),
        "market": scale(hook_hits + emotion_hits + len(clean_text(payload.get("target", ""))) / 3, 30),
        "production": max(58, min(94, 92 - max(0, length - 9000) // 220)),
        "originality": max(60, min(92, 76 + len(set(hook_words) & set(re.findall(r"[\u4e00-\u9fff]{2,4}", text))) * 2)),
    }
    total = round(
        dimensions["hook"] * 0.24
        + dimensions["emotion"] * 0.2
        + dimensions["structure"] * 0.18
        + dimensions["market"] * 0.16
        + dimensions["production"] * 0.12
        + dimensions["originality"] * 0.1
    )
    grade = "S" if total >= 88 else "A" if total >= 78 else "B" if total >= 66 else "C"
    issues = []
    if dimensions["hook"] < 78:
        issues.append("前3秒钩子和集尾悬念还不够密，需要把羞辱、损失或身份误判提前。")
    if dimensions["emotion"] < 78:
        issues.append("情绪词和关系压力偏弱，可以增加背叛、误会、求而不得、被迫选择。")
    if dimensions["structure"] < 76:
        issues.append("分集节奏不够清晰，建议每集固定“开场冲突-中段反制-结尾钩子”。")
    if dimensions["production"] < 76:
        issues.append("文本规模或场景可能拉高成本，建议压缩主要场景和群演需求。")
    if not issues:
        issues.append("整体商业元素完整，下一步重点做台词锋利度和每集15秒切片点。")

    return {
        "provider": "local-rules",
        "score": total,
        "grade": grade,
        "dimensions": dimensions,
        "diagnosis": issues,
        "rewritePlan": [
            "把第一集开场改成不可撤销的公开羞辱或合同危机。",
            "每集结尾增加一个具体视觉物件：照片、录音、转账、门外人影。",
            "每6集设置一次阶段性反杀，反杀后立刻抬高对手层级。",
            "让男女主关系线承载利益互保，不只靠误会拉扯。",
        ],
        "marketTags": ["强钩子", "女性向", "逆袭", "打脸", "中低成本可拍"],
    }


def extract_output_text(response: dict[str, Any]) -> str:
    if isinstance(response.get("output_text"), str):
        return response["output_text"]
    parts: list[str] = []
    for item in response.get("output", []) or []:
        for content in item.get("content", []) or []:
            text = content.get("text")
            if isinstance(text, str):
                parts.append(text)
    return "\n".join(parts).strip()


def try_json(text: str) -> Any:
    cleaned = text.strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        return None


def call_openai(system_prompt: str, user_prompt: str) -> tuple[Any | None, str | None]:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return None, "OPENAI_API_KEY is not configured"

    model = os.getenv("OPENAI_MODEL", "gpt-5.2")
    body = {
        "model": model,
        "input": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }
    request = urllib.request.Request(
        "https://api.openai.com/v1/responses",
        data=json.dumps(body, ensure_ascii=False).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=90) as response:
            result = json.loads(response.read().decode("utf-8"))
        text = extract_output_text(result)
        return try_json(text) or {"provider": "openai", "raw": text}, None
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="ignore")
        return None, f"OpenAI API error {exc.code}: {detail}"
    except Exception as exc:  # noqa: BLE001
        return None, f"OpenAI API error: {exc}"


def ai_generate(payload: dict[str, Any]) -> dict[str, Any]:
    system_prompt = (
        "你是中国短剧/漫剧公司的S级爆款剧本总监。输出必须是JSON，字段包含provider,title,logline,"
        "characters数组,beats数组,episodes数组,script字符串。剧本要适合竖屏短剧，强钩子、高反转、可拍摄。"
    )
    user_prompt = json.dumps(payload, ensure_ascii=False)
    result, error = call_openai(system_prompt, user_prompt)
    if isinstance(result, dict):
        result.setdefault("provider", "openai")
        return result
    local = local_generate(payload)
    local["warning"] = error
    return local


def ai_evaluate(payload: dict[str, Any]) -> dict[str, Any]:
    script = clean_text(payload.get("script"))
    if not script:
        return {"error": "请先输入剧本内容。"}

    system_prompt = (
        "你是短剧项目绿灯会评审。按S级商业短剧标准评分。输出JSON，字段包含provider,score,grade,"
        "dimensions对象(hook,emotion,structure,market,production,originality),diagnosis数组,"
        "rewritePlan数组,marketTags数组。"
    )
    user_prompt = json.dumps(payload, ensure_ascii=False)
    result, error = call_openai(system_prompt, user_prompt)
    if isinstance(result, dict):
        result.setdefault("provider", "openai")
        return result
    local = metric_score(script, payload)
    local["warning"] = error
    return local


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(STATIC_DIR), **kwargs)

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A003
        print(f"[{time.strftime('%H:%M:%S')}] {format % args}")

    def send_json(self, payload: Any, status: int = 200) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_body(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        data = self.rfile.read(length).decode("utf-8")
        return json.loads(data or "{}")

    def do_GET(self) -> None:  # noqa: N802
        ensure_data_file()
        if self.path == "/api/health":
            self.send_json(
                {
                    "ok": True,
                    "aiConfigured": bool(os.getenv("OPENAI_API_KEY")),
                    "model": os.getenv("OPENAI_MODEL", "gpt-5.2"),
                    "storage": str(PROJECTS_FILE),
                }
            )
            return
        if self.path == "/api/projects":
            self.send_json(read_json(PROJECTS_FILE, []))
            return
        if self.path == "/":
            self.path = "/index.html"
        return super().do_GET()

    def do_POST(self) -> None:  # noqa: N802
        ensure_data_file()
        try:
            payload = self.read_body()
        except json.JSONDecodeError:
            self.send_json({"error": "JSON格式错误。"}, 400)
            return

        if self.path == "/api/generate":
            self.send_json(ai_generate(payload))
            return
        if self.path == "/api/evaluate":
            self.send_json(ai_evaluate(payload))
            return
        if self.path == "/api/projects":
            projects = payload.get("projects", payload)
            if not isinstance(projects, list):
                self.send_json({"error": "projects必须是数组。"}, 400)
                return
            write_json(PROJECTS_FILE, projects)
            self.send_json({"ok": True, "savedAt": slug_time(), "count": len(projects)})
            return

        self.send_json({"error": "接口不存在。"}, 404)


def main() -> None:
    ensure_data_file()
    port = clamp_int(os.getenv("PORT"), 1000, 65535, 7860)
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"短剧全流程自动化平台已启动: http://127.0.0.1:{port}")
    print("配置 OPENAI_API_KEY 后会自动启用真实AI生成；未配置时使用本地规则引擎。")
    server.serve_forever()


if __name__ == "__main__":
    main()
