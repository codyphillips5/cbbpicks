var firstName = "";
var lastName = "";

var standings, usersList;
var weekList = "";

var standWeek = 5;
for (var y = 1; y <= standWeek; y++) {
	weekList = weekList + `<th scope="col" class="bg-light text-center bg-gradient">Week ${y}</th>`;
}

var tableStart = `<div class="table-responsive"> <table class="table table-hover" id="standings-table"><thead><tr><th class="rank-col bg-light text-center" scope="col">Rank</th><th class="first-col bg-light" scope="col">Name</th>${weekList}<th scope="col" class="bg-light text-center bg-gradient">Total</th><th scope="col" class="bg-light text-center bg-gradient">Percent</th></tr></thead><tbody>`;


Promise.all([CBBApi.fetchStandings(), CBBApi.fetchUsers()])
	.then(function (results) {
	standings = results[0];
	usersList = results[1];

	var tableUser = '';
	var lastWeekTotal = 0;

	for (var key in standings) {
		for (var i = 0; i < standings[key].length; i++) {
			var pointTotal = 0;
			var weekTotal = 0;

			var user = standings[key][i].userId;

			for (var k in usersList) {
				for (var j = 0; j < usersList[k].length; j++) {
						if (user == usersList[k][j].userId) {
							firstName = usersList[k][j].FirstName;
							lastName = usersList[k][j].LastName;
					}
				}
			}
			tableUser += `<tr><th class="rank-col bg-light bg-gradient text-center"></th><th class="first-col bg-light bg-gradient">${firstName + " " + lastName}</th>`;

			for(var stand = 1; stand <= standWeek; stand++) {
				pointTotal = pointTotal + standings[key][i]["week_" + stand];
				weekTotal++;
				if(standings[key][i]["week_" + stand + "_top"]) {
					tableUser += `<td class='table-success text-center'>${standings[key][i]["week_" + stand]}</td>`;
				}
				else {
					tableUser += `<td class="text-center" id='week ${stand}'>${standings[key][i]["week_" + stand]}</td>`;
				}
			}
			var perc = (pointTotal / (standWeek * 10)) * 100;
			tableUser += `<td class="bg-light first-col active fw-bolder text-center">${pointTotal}</td>`;
			tableUser += `<td class="bg-light first-col text-center"> ${perc.toFixed(2)}%</td></tr>`;
			lastWeekTotal = weekTotal;
		}
	}
	var tableEnd = `</tbody></table>`;
	document.getElementById("standings").innerHTML = tableStart + tableUser + tableEnd;
	sortTable(lastWeekTotal + 1);
}).catch(function (err) {
	if (typeof CBBLogger !== 'undefined') {
		CBBLogger.error('Standings load failed', err);
	}
});

function sortTable(n) {
  var table, rows, switching, i, x, y, shouldSwitch, dir, switchcount = 0;
  table = document.getElementById("standings-table");
  switching = true;
  //Set the sorting direction to ascending:
  dir = "desc"; 
  /*Make a loop that will continue until
  no switching has been done:*/
  while (switching) {
    //start by saying: no switching is done:
    switching = false;
    rows = table.rows;
    /*Loop through all table rows (except the
    first, which contains table headers):*/
    for (i = 1; i < (rows.length - 1); i++) {
      //start by saying there should be no switching:
      shouldSwitch = false;
      /*Get the two elements you want to compare,
      one from current row and one from the next:*/
      x = rows[i].getElementsByTagName("TD")[n-1];
      y = rows[i + 1].getElementsByTagName("TD")[n-1];
      /*check if the two rows should switch place,
      based on the direction, asc or desc:*/
      if (dir == "asc") {
        if (Number(x.innerHTML) > Number(y.innerHTML)) {
          //if so, mark as a switch and break the loop:
          shouldSwitch= true;
          break;
        }
      } else if (dir == "desc") {
        if (Number(x.innerHTML) < Number(y.innerHTML)) {
          //if so, mark as a switch and break the loop:
          shouldSwitch = true;
          break;
        }
      }
    }
    if (shouldSwitch) {
      /*If a switch has been marked, make the switch
      and mark that a switch has been done:*/
      rows[i].parentNode.insertBefore(rows[i + 1], rows[i]);
      switching = true;
      //Each time a switch is done, increase this count by 1:
      switchcount ++;      
    } else {
      /*If no switching has been done AND the direction is "asc",
      set the direction to "desc" and run the while loop again.*/
      if (switchcount == 0 && dir == "asc") {
        dir = "desc";
        switching = true;
      }
    }
  }
  assignRanks();
}

function assignRanks() {
  var table = document.getElementById("standings-table");
  if (!table) {
    return;
  }
  var rows = table.rows;
  var totals = [];
  for (var i = 1; i < rows.length; i++) {
    var cells = rows[i].getElementsByTagName("TD");
    totals.push(Number(cells[cells.length - 2].innerHTML));
  }
  for (var k = 0; k < totals.length; k++) {
    var rankCell = rows[k + 1].getElementsByTagName("TH")[0];
    var tiedWithRowAbove = k > 0 && totals[k] === totals[k - 1];
    rankCell.textContent = tiedWithRowAbove ? "" : String(k + 1);
  }
}
