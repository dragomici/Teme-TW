// Weather Message Generator

// 1. Select the elements we need (once, at the top)
const weatherSelect = document.getElementById("weather");
const usernameInput = document.getElementById("username");
const messageButton = document.getElementById("messageButton");
const msgEl = document.getElementById("msg");

// 2. The function that does the work
function showMessage() {
  // Read the values inside the handler, so we always get the current ones
  const weather = weatherSelect.value;
  const name = usernameInput.value.trim();

  let message;
  let color;

  // The comparison is case-sensitive: "Sunny", not "sunny"
  if (weather === "Sunny") {
    message = "Perfect day for a walk!";
    color = "orange";
  } else if (weather === "Rainy") {
    message = "Don't forget your umbrella!";
    color = "blue";
  } else if (weather === "Snowy") {
    message = "Stay warm and drive carefully!";
    color = "grey";
  } else if (weather === "Windy") {
    message = "Hold on to your hat!";
    color = "green";
  } else if (weather === "Foggy") {
    message = "Drive slowly and keep your distance!";
    color = "slategrey";
  } else {
    message = "Unknown weather - please choose an option.";
    color = "black";
  }

  // Step 4: put the name first, but only if the user typed one
  if (name !== "") {
    message = name + ", " + message.charAt(0).toLowerCase() + message.slice(1);
  }

  // Assign with = (not +=), so the messages do not pile up.
  // textContent is safe: user text is never parsed as HTML.
  msgEl.textContent = message;
  msgEl.style.color = color;
}

// 3. Connect the function to the button's click event
messageButton.addEventListener("click", showMessage);

// Step 6: also update the message as soon as the selection changes
weatherSelect.addEventListener("change", showMessage);
