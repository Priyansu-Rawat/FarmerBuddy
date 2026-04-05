document.addEventListener("DOMContentLoaded", function () {

    const recordList = document.getElementById("recordList");

    if (records.length === 0) {
        recordList.innerHTML = "<li>No records found</li>";
        return;
    }

    records.forEach(record => {
        const li = document.createElement("li");

        li.innerHTML = `
            <strong>${record.description}</strong><br>
            <small>${record.timestamp}</small>
        `;

        recordList.appendChild(li);
    });

});