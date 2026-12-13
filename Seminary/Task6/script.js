window.onload = function () {
    const clock = document.getElementById("clock");
    const openButton = document.getElementById("openButton");
    const countdown = document.getElementById("countdown");
    const overlay = document.getElementById("overlay");
    const secondsInput = document.getElementById("secondsInput");
    const startButton = document.getElementById("startButton");
    const cancelButton = document.getElementById("cancelButton");

    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    clock.textContent = `${hours}:${minutes}:${seconds}`;

    setInterval(function () {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        const seconds = String(now.getSeconds()).padStart(2, "0");
        clock.textContent = `${hours}:${minutes}:${seconds}`;
    }, 1000);

    openButton.addEventListener("click", function () {
        secondsInput.value = "";
        overlay.classList.remove("hidden");
        secondsInput.focus();
    });

    cancelButton.addEventListener("click", function () {
        overlay.classList.add("hidden");
        openButton.focus();
    });

    secondsInput.addEventListener("input", function () {
        secondsInput.value = secondsInput.value.replace(/\D/g, "");
    });

    startButton.addEventListener("click", function () {
        if (secondsInput.value === "") {
            alert("Введите время в секундах от 0 до 9999.");
            secondsInput.focus();
            return;
        }

        let remaining = parseInt(secondsInput.value, 10);
        const minutes = String(Math.floor(remaining / 60)).padStart(2, "0");
        const seconds = String(remaining % 60).padStart(2, "0");

        countdown.textContent = `${minutes}:${seconds}`;
        overlay.classList.add("hidden");
        openButton.classList.add("hidden");
        countdown.classList.remove("hidden");

        if (remaining === 0) {
            alert("Время вышло!");
            countdown.classList.add("hidden");
            openButton.classList.remove("hidden");
            return;
        }

        const timer = setInterval(function () {
            remaining = remaining - 1;

            const minutes = String(Math.floor(remaining / 60)).padStart(2, "0");
            const seconds = String(remaining % 60).padStart(2, "0");
            countdown.textContent = `${minutes}:${seconds}`;

            if (remaining === 0) {
                clearInterval(timer);
                alert("Время вышло!");
                countdown.classList.add("hidden");
                openButton.classList.remove("hidden");
            }
        }, 1000);
    });
};
