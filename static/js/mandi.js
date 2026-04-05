async function getMandiPrice() {
  const crop = document.getElementById("crop-name").value;

  if (!crop) {
    alert("Enter crop name");
    return;
  }

  try {
    const apiKey = "YOUR_DATA_GOV_API_KEY";

    const response = await fetch(
      `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${apiKey}&format=json&filters[commodity]=${crop}`
    );

    const data = await response.json();

    console.log(data);

    if (!data.records || data.records.length === 0) {
      document.getElementById("mandi-result").innerHTML = "No data found";
      return;
    }

    let output = `<h3>Results:</h3>`;

    data.records.slice(0, 5).forEach(item => {
      output += `
        <div style="border:1px solid #ccc; margin:10px; padding:10px;">
          <p><b>📍 State:</b> ${item.state}</p>
          <p><b>🏪 Market:</b> ${item.market}</p>
          <p><b>🌾 Commodity:</b> ${item.commodity}</p>
          <p><b>💰 Price:</b> ₹${item.modal_price}</p>
        </div>
      `;
    });

    document.getElementById("mandi-result").innerHTML = output;

  } catch (error) {
    console.log(error);
    alert("Error fetching mandi data");
  }
}