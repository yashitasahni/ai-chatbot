let prompt = document.querySelector("#prompt");
let chatcontainer = document.querySelector(".chat-container");
let sendBtn = document.querySelector("#submit");
let imagebtn = document.querySelector("#image");
let imageinput = document.querySelector("#image input");  // ✅ fixed selector
let image = document.querySelector("#image img");

const api_url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyDps0kQiPn0BETcoRTXVnWEtpYuxdcn5mM";

let user = {
    message: null,
    file: {
        mime_type: null,
        data: null
    }
};

async function generateResponse(aichatbox, message) {
    let parts = [{ text: message }];
    if (user.file.data) {
        parts.push({ inline_data: user.file });  // ✅ no nested array
    }

    let requestoption = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [
                {
                    parts: parts
                }
            ]
        })
    };

    try {
        let response = await fetch(api_url, requestoption);
        let data = await response.json();

        console.log(data);

        aichatbox.querySelector(".ai-chat-area").innerHTML =
            data.candidates?.[0]?.content?.parts?.[0]?.text ||
            "Sorry, I couldn't generate a response.";

        chatcontainer.scrollTop = chatcontainer.scrollHeight;
    } catch (error) {
        console.error(error);
        aichatbox.querySelector(".ai-chat-area").innerHTML = "Error fetching response.";
    }
  finally {
    chatcontainer.scrollTo({ top: chatcontainer.scrollHeight, behavior: "smooth" });
    image.src = "im.svg"; // reset to default placeholder
    image.classList.remove("choose");
    user.file = { mime_type: null, data: null }; // reset properly
}

}

function createchatbox(html, classes) {
    let div = document.createElement("div");
    div.innerHTML = html;
    div.classList.add(classes);
    return div;
}

function handleChatResponse(usermessage) {
    user.message = usermessage;
    if (user.message.trim() === "") return;

    // User chat bubble
    let html = `
        <img src="user.png" alt="user" id="userImage" width="50">
        <div class="user-chat-area">
            ${user.message}
            ${
                user.file.data
                    ? `<img src="data:${user.file.mime_type};base64,${user.file.data}" class="chooseimg"/>`
                    : ""
            }
        </div>
    `;
    let userchatbox = createchatbox(html, "user-chat-box");
    chatcontainer.appendChild(userchatbox);

    prompt.value = "";
    chatcontainer.scrollTop = chatcontainer.scrollHeight;

    // AI chat bubble with loader
    setTimeout(() => {
        let aiHtml = `
            <img src="ai.png" alt="AI" id="AiImage" width="70">
            <div class="ai-chat-area">
                <img src="loader.gif" alt="loading" width="50px"> 
            </div>
        `;
        let aichatbox = createchatbox(aiHtml, "ai-chat-box");
        chatcontainer.appendChild(aichatbox);

        generateResponse(aichatbox, user.message); // ✅ fixed

        chatcontainer.scrollTop = chatcontainer.scrollHeight;
    }, 600);
}

// Enter key
prompt.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        handleChatResponse(prompt.value);
    }
});

// Image input change
imageinput.addEventListener("change", () => {
    const file = imageinput.files[0];
    if (!file) return;

    let reader = new FileReader();
    reader.onload = (e) => {  // ✅ fixed syntax
        let base64string = e.target.result.split(",")[1];
        user.file = {
            mime_type: file.type,
            data: base64string
        };
        image.src = `data:${user.file.mime_type};base64,${user.file.data}`; // ✅ template literal
        image.classList.add("choose");
    };

    reader.readAsDataURL(file);
});

// Send button click
sendBtn.addEventListener("click", () => {
    handleChatResponse(prompt.value);
});

// Image button click
imagebtn.addEventListener("click", () => {
    imagebtn.querySelector("input").click();
});
