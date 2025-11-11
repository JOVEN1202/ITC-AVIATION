document.addEventListener("DOMContentLoaded", () => {
  const bookingForm = document.querySelector(".booking-form");
  const flightResults = document.getElementById("flight-results");

  const getOccupiedSeats = () => {
    const data = localStorage.getItem("occupiedSeats");
    return data ? JSON.parse(data) : {};
  };

  const saveOccupiedSeats = (newSeats) => {
    localStorage.setItem("occupiedSeats", JSON.stringify(newSeats));
  };

  const cityDistances = {
    "Manila_Tokyo": 3000,
    "Manila_Seoul": 2500,
    "Manila_Singapore": 1400,
    "Manila_Hong Kong": 1200,
    "Cebu_Tokyo": 3100,
    "Cebu_Seoul": 2600,
    "Cebu_Singapore": 1500,
    "Cebu_Hong Kong": 1300
  };

  const calculatePrice = (from, to) => {
    const key = `${from}_${to}`;
    const reverseKey = `${to}_${from}`;
    const distance = cityDistances[key] || cityDistances[reverseKey] || Math.floor(Math.random() * 8000) + 1000;
    const basePrice = 3000;
    const pricePerKm = 3;
    return basePrice + distance * pricePerKm;
  };

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();
    flightResults.innerHTML = "";

    const from = bookingForm.querySelector('input[placeholder="Origin Country/City"]').value.trim();
    const to = bookingForm.querySelector('input[placeholder="Destination Country/City"]').value.trim();
    const date = bookingForm.querySelector('input[type="date"]').value;
    const passengers = parseInt(bookingForm.querySelector('input[type="number"]').value);

    const price = calculatePrice(from, to);

    const card = document.createElement("div");
    card.classList.add("card");

    // Seat map container
    const seatMap = document.createElement("div");
    seatMap.classList.add("seat-map");

    const rows = 10;
    const seatCols = ["A","B","C","D","E","F"];
    const occupiedData = getOccupiedSeats();
    const flightKey = `${from}_${to}_${date}`;
    const occupiedSeats = occupiedData[flightKey] || ["1A","1B","3C","5D","7F"];

    for (let r = 1; r <= rows; r++) {
      const rowDiv = document.createElement("div");
      rowDiv.classList.add("seat-row");

      seatCols.forEach((c, index) => {
        const seat = document.createElement("button");
        seat.classList.add("seat");
        seat.textContent = r + c;

        if (c === "A" || c === "F") { seat.classList.add("window"); seat.title="Window Seat"; }
        else if (c === "C" || c === "D") { seat.classList.add("aisle"); seat.title="Aisle Seat"; }
        else { seat.classList.add("middle"); seat.title="Middle Seat"; }

        if (occupiedSeats.includes(seat.textContent)) {
          seat.disabled = true;
          seat.style.background = "#555";
          seat.style.color = "#fff";
        }

        if (index === 2) {
          const aisleSpace = document.createElement("div");
          rowDiv.appendChild(aisleSpace);
        }

        rowDiv.appendChild(seat);
      });

      seatMap.appendChild(rowDiv);
    }

    card.innerHTML = `
      <h3>${from} → ${to}</h3>
      <p>Date: ${date}</p>
      <p>Passengers: ${passengers}</p>
      <p>Price: ₱${price.toLocaleString()} per person</p>
      <p>Total: ₱${(price * passengers).toLocaleString()}</p>
      <p class="selected-seat">Selected Seats: <span>None</span></p>
      <button class="btn review-flight">Review Booking</button>
    `;
    card.appendChild(seatMap);
    flightResults.appendChild(card);

    const selectedSeats = [];
    const seatDisplay = card.querySelector(".selected-seat span");

    card.querySelectorAll(".seat").forEach(seat => {
      seat.addEventListener("click", () => {
        if (seat.classList.contains("selected")) {
          seat.classList.remove("selected");
          selectedSeats.splice(selectedSeats.indexOf(seat.textContent), 1);
        } else {
          if (selectedSeats.length < passengers) {
            seat.classList.add("selected");
            selectedSeats.push(seat.textContent);
          } else alert(`You can only select ${passengers} seats.`);
        }
        seatDisplay.textContent = selectedSeats.length ? selectedSeats.join(", ") : "None";
      });
    });

    // Review Booking button
    card.querySelector(".review-flight").addEventListener("click", () => {
      if (selectedSeats.length !== passengers) {
        alert(`Please select ${passengers} seats before reviewing.`);
        return;
      }

      // Create summary modal
      const modal = document.createElement("div");
      modal.classList.add("modal");
      modal.style.position = "fixed";
      modal.style.top = "0";
      modal.style.left = "0";
      modal.style.width = "100%";
      modal.style.height = "100%";
      modal.style.background = "rgba(0,0,0,0.8)";
      modal.style.display = "flex";
      modal.style.alignItems = "center";
      modal.style.justifyContent = "center";
      modal.style.zIndex = "1000";

      modal.innerHTML = `
        <div style="background:white; color:#000; padding:2em; border-radius:10px; width:90%; max-width:400px; text-align:center;">
          <h2>Booking Summary</h2>
          <p><strong>From:</strong> ${from}</p>
          <p><strong>To:</strong> ${to}</p>
          <p><strong>Date:</strong> ${date}</p>
          <p><strong>Passengers:</strong> ${passengers}</p>
          <p><strong>Selected Seats:</strong> ${selectedSeats.join(", ")}</p>
          <p><strong>Price per passenger:</strong> ₱${price.toLocaleString()}</p>
          <p><strong>Total Price:</strong> ₱${(price * passengers).toLocaleString()}</p>
          <button class="btn confirm-booking">Confirm</button>
          <button class="btn cancel-booking" style="background:#555; margin-left:10px;">Cancel</button>
        </div>
      `;

      document.body.appendChild(modal);

      // Confirm booking
      modal.querySelector(".confirm-booking").addEventListener("click", () => {
        if (!occupiedData[flightKey]) occupiedData[flightKey] = [];
        occupiedData[flightKey] = occupiedData[flightKey].concat(selectedSeats);
        saveOccupiedSeats(occupiedData);

        // Disable seats visually
        selectedSeats.forEach(seatNumber => {
          card.querySelectorAll(".seat").forEach(seat => {
            if (seat.textContent === seatNumber) {
              seat.disabled = true;
              seat.classList.remove("selected");
              seat.style.background = "#555";
              seat.style.color = "#fff";
            }
          });
        });

        alert("Booking confirmed! Thank you for flying with Aviabook.");
        document.body.removeChild(modal);
      });

      // Cancel booking
      modal.querySelector(".cancel-booking").addEventListener("click", () => {
        document.body.removeChild(modal);
      });
    });
  });
});
