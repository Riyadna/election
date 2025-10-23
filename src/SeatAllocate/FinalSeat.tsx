import React, { useEffect, useState } from 'react';
import '../Design/FinalSeat.css';

interface CountryData {
  country_id: number;
  country_name: string;
}

interface Party {
  party_id: number;
  party_name: string;
  votes: number;
}

interface FirstRoundSeat {
  party_id: number;
  party_name: string;
  seats: number;
  remainder: number;
}

const FinalSeat = () => {
  const [country, setCountry] = useState("");
  const [countryData, setCountryData] = useState<CountryData | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState({
    districtName: "",
    districtId: null as number | null
  });
  const [validVote, setValidVotes] = useState<number | null>(null);
  const [parties, setParties] = useState<Party[]>([]);
  const [totalSeats, setTotalSeats] = useState<number | null>(null);

  // ✅ Save final seats to backend
  const saveFinalSeats = async (
    finalSeatAllocation: { party_id: number; party_name: string; seats: number }[]
  ) => {
    if (!countryData || !selectedDistrict.districtId) {
      alert("⚠️ Missing country or district info");
      return;
    }

    try {
      // 🔑 Ensure disqualified parties are included with 0 seats
      const disqualified = parties
        .filter(p => !isQualified(p.votes))
        .map(p => ({
          party_id: p.party_id,
          party_name: p.party_name,
          seats: 0
        }));

      // 🔑 Merge qualified + disqualified, deduplicate by party_id
      const uniqueParties = Object.values(
        [...finalSeatAllocation, ...disqualified].reduce((acc, p) => {
          acc[p.party_id] = p;
          return acc;
        }, {} as { [key: number]: { party_id: number; party_name: string; seats: number } })
      );

      const res = await fetch("http://localhost:8080/User/finalSeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          district_id: selectedDistrict.districtId,
          country_id: countryData.country_id,
          parties: uniqueParties   // ✅ match backend servlet
        })
      });

      const data = await res.json();
      if (data.status === "success") {
        console.log("✅ Final seats saved successfully:", data);
      } else {
        console.error("❌ Failed to save seats:", data.message);
      }
    } catch (err) {
      console.error("⚠️ Error posting final seats:", err);
    }
  };

  const handleNext = async () => {
    await saveFinalSeats(finalSeatAllocation);
    window.location.href = '/selectDistrict';
  };

  const handleSummary = async () => {
    await saveFinalSeats(finalSeatAllocation);
    window.location.href = '/summary';
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const countryRes = await fetch("http://localhost:8080/User/country");
        const result = await countryRes.json();
        const data: CountryData = result.country ? result.country : result;

        if (!data || !data.country_name) {
          alert("⚠️ No country found. Please select country first.");
          window.location.href = "/selectCountry";
          return;
        }

        setCountry(data.country_name);
        setCountryData(data);

        const districtRes = await fetch("http://localhost:8080/User/selectedDistrict");
        const districtData = await districtRes.json();
        if (districtData?.status === "success") {
          const districtId = districtData.districtId;

          setSelectedDistrict({
            districtName: districtData.districtName,
            districtId: districtId
          });

          const votesRes = await fetch(`http://localhost:8080/User/validVote?districtId=${districtId}`);
          const votesData = await votesRes.json();
          if (votesData.status === "success") {
            setValidVotes(votesData.validVote);
          }

          const nameRes = await fetch(`http://localhost:8080/User/partyName?districtId=${districtId}`);
          const nameData = await nameRes.json();
          const partyNames = nameData.status === "success" ? nameData.parties : [];

          const partyRes = await fetch(`http://localhost:8080/User/partyVote?districtId=${districtId}`);
          const partyData = await partyRes.json();

          if (partyData.status === "success") {
            const votesObj = partyData.votes;
            const partyList: Party[] = Object.keys(votesObj).map(partyId => {
              const partyNameObj = partyNames.find((p: any) => p.party_id.toString() === partyId);
              return {
                party_id: parseInt(partyId),
                party_name: partyNameObj ? partyNameObj.party_name : "Unknown",
                votes: votesObj[partyId]
              };
            });

            const seatRes = await fetch(`http://localhost:8080/User/seatCount?districtId=${districtId}`);
            const seatData = await seatRes.json();
            if (seatData.status === "success") {
              setTotalSeats(seatData.totalSeats);
            }

            partyList.sort((a, b) => b.votes - a.votes);
            setParties(partyList);
          }
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        alert("⚠️ Failed to fetch data");
      }
    };

    fetchData();
  }, []);

  const isQualified = (votes: number) => {
    if (!validVote) return false;
    return votes >= validVote * 0.05;
  };

  const qualifiedVotes = parties.filter(p => isQualified(p.votes));
  const qualifiedVotesSum = qualifiedVotes.reduce((sum, p) => sum + p.votes, 0);
  const disqualifiedVotesSum = parties.filter(p => !isQualified(p.votes)).reduce((sum, p) => sum + p.votes, 0);

  const remainingSeats = totalSeats !== null ? totalSeats - 1 : null; // -1 for bonus seat
  const votesPerSeat = remainingSeats && remainingSeats > 0 ? Math.floor(qualifiedVotesSum / remainingSeats) : null;

  // ✅ First round seat allocation
  const firstRoundSeats: FirstRoundSeat[] =
    votesPerSeat !== null
      ? qualifiedVotes
          .map(p => ({
            party_id: p.party_id,
            party_name: p.party_name,
            seats: Math.floor(p.votes / votesPerSeat),
            remainder: p.votes % votesPerSeat
          }))
          .sort((a, b) => b.remainder - a.remainder)
      : [];

  const allocatedSeats = firstRoundSeats.reduce((sum, p) => sum + p.seats, 0);
  const seatsLeft = remainingSeats !== null ? remainingSeats - allocatedSeats : null;

  // ✅ Bonus seat
  const maxVoteParty = parties.length > 0 ? parties[0] : null;
  const bonusSeatParty = maxVoteParty ? maxVoteParty.party_name : "";

  // ✅ Second round allocation (extra seats only)
  let secondRoundExtra: { party_id: number; party_name: string; seats: number }[] = [];
  if (seatsLeft !== null && seatsLeft > 0 && firstRoundSeats.length > 0) {
    const sortedByRemainder = [...firstRoundSeats].sort((a, b) => b.remainder - a.remainder);
    secondRoundExtra = sortedByRemainder.slice(0, seatsLeft).map(p => ({
      party_id: p.party_id,
      party_name: p.party_name,
      seats: 1
    }));
  }

  // ✅ Final seat allocation
  let finalSeatAllocation: { party_id: number; party_name: string; seats: number }[] = [];
  if (parties.length > 0) {
    finalSeatAllocation = firstRoundSeats.map(p => ({
      party_id: p.party_id,
      party_name: p.party_name,
      seats: p.seats
    }));

    secondRoundExtra.forEach(extra => {
      const idx = finalSeatAllocation.findIndex(p => p.party_id === extra.party_id);
      if (idx !== -1) {
        finalSeatAllocation[idx].seats += extra.seats;
      } else {
        finalSeatAllocation.push(extra);
      }
    });

    if (maxVoteParty) {
      const idx = finalSeatAllocation.findIndex(p => p.party_id === maxVoteParty.party_id);
      if (idx !== -1) {
        finalSeatAllocation[idx].seats += 1;
      } else {
        finalSeatAllocation.push({
          party_id: maxVoteParty.party_id,
          party_name: maxVoteParty.party_name,
          seats: 1
        });
      }
    }
  }

  return (
    <div className="district-page">
      <div className="overlay"></div>
      <div className="header">
        <span className="dot"></span>
        <span className="country-name">{country}</span>
      </div>
      <div className="card-final">
        <h2 className="h2">Election Result</h2>
        <h3 className='h3'>{selectedDistrict.districtName}</h3>

        {parties.length > 0 && (
          <div className="scroll-container">
            {validVote !== null && (
              <>
                <p>Valid Votes: {validVote}</p>
                <p>Qualified vote(Above 5%): {Math.round(validVote * 0.05)}</p>
              </>
            )}

            <h4 className='h4'>Party Votes</h4>
            <div className='under'>----------------</div>
            <ul>
              {parties.map(p => (
                <li key={p.party_id}>
                  {p.party_name}: {p.votes} — {isQualified(p.votes) ? "Qualified" : "Disqualified"}
                </li>
              ))}
            </ul>

            <p><strong>Qualified Votes:</strong> {qualifiedVotesSum}</p>
            <p><strong>Disqualified Votes:</strong> {disqualifiedVotesSum}</p>

            {maxVoteParty && (
              <p>🎁 Bonus Seat for Party {bonusSeatParty}</p>
            )}

            {remainingSeats !== null && (
              <>
                <p><strong>Total Seats (without bonus):</strong> {remainingSeats}</p>
                {votesPerSeat !== null && (
                  <p><strong>Votes per Seat:</strong> {votesPerSeat}</p>
                )}
              </>
            )}

            {firstRoundSeats.length > 0 && (
              <>
                <h4 className='h4'>First Round Allocation</h4>
                <div className='under'>--------------------------------</div>
                <ul>
                  {firstRoundSeats.map(p => (
                    <li key={p.party_id}>
                      {p.party_name}: {p.seats} seat (Remainder: {p.remainder})
                    </li>
                  ))}
                </ul>
                <p><strong>Remaining Seats After 1st Round:</strong> {seatsLeft}</p>
              </>
            )}

            {secondRoundExtra.length > 0 && (
              <>
                <h4>Second Round Allocation (Extra Seats)</h4>
                <ul>
                  {secondRoundExtra.map(p => (
                    <li key={p.party_id}>
                      {p.party_name}: +{p.seats}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {finalSeatAllocation.length > 0 && (
              <>
                <h3>🏆 Final Seat Allocation</h3>
                
                <table className="final-seat-table">
                  <thead>
                    <tr>
                      <th>Party</th>
                      <th>Total Seats</th>
                    </tr>
                  </thead>
                  <tbody>
                    {finalSeatAllocation.map(p => (
                      <tr key={p.party_id}>
                        <td>{p.party_name}</td>
                        <td>{p.seats}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        )}

        <div className="count">
          <button className="next-btn" onClick={handleNext}>Next District</button>
        </div>
        <div>
          <button className="summary-btn" onClick={handleSummary}>Show Summary</button>
        </div>
      </div>
    </div>
  );
};

export default FinalSeat;
