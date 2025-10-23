import { useEffect, useState } from "react";

const ValidVote = () => {
  const [country, setCountry] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState({
    districtName: "",
    districtId: null
  });
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch country
        const countryRes = await fetch("http://localhost:8080/User/country");
        const countryData = await countryRes.json();
        if (countryData?.status === "success") {
          setCountry(countryData.country_name);
        }

        // Fetch last selected district
        const districtRes = await fetch("http://localhost:8080/User/selectedDistrict");
        const districtData = await districtRes.json();

        if (districtData?.status === "success") {
          setSelectedDistrict({
            districtName: districtData.districtName,
            districtId: districtData.districtId
          });
          const validVoteRes = await fetch(`http://localhost:8080/User/validVote?districtId=${districtData.districtId}`);
          const validVoteData = await validVoteRes.json();

          if (validVoteData.status === "success") {
            setInputValue(validVoteData.validVote.toString());
          } else {
            console.warn("No valid votes found, user must enter new one");
          }
        } else {
          console.warn("⚠️ No district found");
        }
      } catch (error) {
        console.error("❌ Error fetching country/district:", error);
      }
    };

    fetchData();
  }, []);

  const handleNext = async () => {
    if (!inputValue.trim() || !selectedDistrict.districtId) {
      alert("⚠️ District not selected or input empty");
      return;
    }

    try {
      const res = await fetch("http://localhost:8080/User/validVote", {  // <-- Path fixed
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          districtId: selectedDistrict.districtId,
          validVote: Number(inputValue)
        }),
      });
      console.log("district id", selectedDistrict.districtId)

      const data = await res.json();
      console.log("Server response:", data);

      if (data.status === "success") {

        window.location.href = "/partyVote"; // redirect
      } else {
        alert("⚠️ Failed to save valid vote: " + data.message);
      }
    } catch (error) {
      console.error("❌ Error saving valid vote:", error);
      alert("Server error while saving valid vote.");
    }
  };

  return (
    <div className="district-page">
      <div className="overlay"></div>
      <div className="header">
        <span className="dot"></span>
        <span className="country-name">{country}</span>
      </div>

      <div className="card">
        <h2 className="title">
          {selectedDistrict.districtName} District Valid Vote
        </h2>

        <input
          type="number"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="district-input"
          placeholder={`Enter Valid Vote`}
        />

        <div className="count">
          <button
            className="next-btn"
            onClick={handleNext}
            disabled={!inputValue.trim() || !selectedDistrict.districtId}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default ValidVote;
