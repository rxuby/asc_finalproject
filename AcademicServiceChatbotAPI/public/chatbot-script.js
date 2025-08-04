(function () {
  const scriptTag = document.currentScript;

  if (!scriptTag) {
    console.error("ไม่สามารถเข้าถึงแท็ก <script> ปัจจุบันได้");
    return;
  }
  const userImageUrl =
    scriptTag.getAttribute("image-url") ||
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAfQAAAH0CAMAAAD8CC+4AAAAflBMVEUAAAD////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////vroaSAAAAKXRSTlMAPyXCe9zyMRsMU8qK05Dt6BKwYzgrSwipRZ1epBa2lmp29yC74lmBcNUPbqUAAA24SURBVHja7NpJctswEAVQUDRFyaZM09Y8RWNZuP8Fs0plkywSiyTkeu8KqEb/7uoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA9GMx3o0Gg1lZTrMsm5ZlORucR8048O0sZvNb9f5SvMW/GV4n+bL6WA0CD28xPaxf6vgPrnm1mQUeVHbbTuL/OeU/Prz8g2nmVR6/qn4/ZoGHsNusi3g3ebVaBFK2WFWTeG+ny7EMpGl0u8S2vG2fFXxymkMe2zXczgPpGG/2sQv1WrJLRLY9xc5cP0eBnu2eitixy3OgR/P32If61bq2J+NbEXuzXwU6d34dxl4VB0Nct7J97N+wEuq6U+YxDaeqCXRhlkKV/zL8dIHRvsEypqU+6u3tatYxPW8fgfYchzFJk2mgHc9FTNZSkG/DIJXI/menJ6393hZVTF1hSXdfWcI/+29bU/v9NNv4GOpN4D42dXwY+TnwdU1KC7if7N2HfuIwDAZwQchgpEkYYe9xfO//gnft0Qk0TkBOYuv/AO2vFTiKbMnZPHlpf9wwRs1MpDD7oBbqx5UT049YVvvd/K4NiaKmNcrgvuvLEl/QH9TXUZb4IpIDak2y+Pz8I2puIcX4nM7gsnN6f/7pR+AWykHpXBbg4bQa9M4/9z2w8qQLSl37ABbrhL4bc5/KkGYYVcsQHJxmCeevtiRUNI/gsKHbph44rUlka0RgEA3pnqYLTn0SWVJwcPd0X9IFJ0eqcxlO4BA16TeJC06hHKj51QYsGllphAdOrhyV1V9tb1GWOVjFUqa5awYWLmXrglUk+y96Y46Usvng5UnUb3oBjy6pWIFXJCu8zoNRc1KRgtlRsrkrG3BpkxIPzFx5c/vhBC4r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";

  const button = document.createElement("button");
  const img = document.createElement("img");

  img.src = userImageUrl;
  img.style.width = "40px";
  img.style.height = "40px";
  img.style.display = "block";
  img.style.margin = "0 auto";

  button.appendChild(img);
  button.style.position = "fixed";
  button.style.bottom = "20px";
  button.style.right = "20px";
  button.style.width = "60px";
  button.style.height = "60px";
  button.style.borderRadius = "50%";
  button.style.backgroundColor = "#2438A7";
  button.style.border = "none";
  button.style.cursor = "pointer";
  button.style.display = "flex";
  button.style.alignItems = "center";
  button.style.justifyContent = "center";
  button.style.transition = "transform 0.3s ease, box-shadow 0.3s ease";

  button.onmouseover = () => {
    button.style.transform = "scale(1.1)";
    button.style.boxShadow = "0 4px 15px rgba(0, 0, 0, 0.3)";
  };
  button.onmouseout = () => {
    button.style.transform = "scale(1)";
    button.style.boxShadow = "none";
  };

  const iframeContainer = document.createElement("div");
  iframeContainer.style.position = "fixed";
  iframeContainer.style.bottom = "20px";
  iframeContainer.style.right = "20px";
  iframeContainer.style.width = "400px";
  iframeContainer.style.height = "600px";
  iframeContainer.style.borderRadius = "10px";
  iframeContainer.style.boxShadow = "0 5px 20px rgba(0, 0, 0, 0.2)";
  iframeContainer.style.transition = "transform 0.3s ease, opacity 0.3s ease";
  iframeContainer.style.opacity = "0";
  iframeContainer.style.transform = "translateY(100%)";
  iframeContainer.style.zIndex = "9999";
  iframeContainer.style.overflow = "hidden";
  iframeContainer.style.display = "none";

  const iframe = document.createElement("iframe");
  iframe.src = "http://localhost:3000/chatbox";
  iframe.style.width = "100%";
  iframe.style.height = "100%";
  iframe.style.border = "none";

  const closeButton = document.createElement("button");
  closeButton.innerHTML = "&#10006;";
  closeButton.style.position = "absolute";
  closeButton.style.top = "20px";
  closeButton.style.right = "10px";
  closeButton.style.backgroundColor = "transparent";
  closeButton.style.color = "white";
  closeButton.style.border = "none";
  closeButton.style.width = "40px";
  closeButton.style.height = "30px";
  closeButton.style.cursor = "pointer";
  closeButton.style.zIndex = "10000";
  closeButton.style.fontSize = "20px";

  closeButton.onclick = () => {
    iframeContainer.style.transform = "translateY(100%)";
    iframeContainer.style.opacity = "0";
    setTimeout(() => {
      iframeContainer.style.display = "none";
    }, 300);
    isChatOpen = false;
  };

  iframeContainer.appendChild(iframe);
  iframeContainer.appendChild(closeButton);

  let isChatOpen = false;
  button.onclick = () => {
    if (isChatOpen) {
      iframeContainer.style.transform = "translateY(100%)";
      iframeContainer.style.opacity = "0";
      setTimeout(() => {
        iframeContainer.style.display = "none";
      }, 300);
    } else {
      iframeContainer.style.display = "block";
      setTimeout(() => {
        iframeContainer.style.transform = "translateY(0)";
        iframeContainer.style.opacity = "1";
      }, 10);
    }
    isChatOpen = !isChatOpen;
  };

  document.body.appendChild(button);
  document.body.appendChild(iframeContainer);
})();
