/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 88.14710957722174, "KoPercent": 11.852890422778257};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.6555682238382843, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.5359126531233356, 500, 1500, "02 Painel inicial"], "isController": false}, {"data": [0.7141635572139303, 500, 1500, "04 Médicos ativos"], "isController": false}, {"data": [0.6955894145950281, 500, 1500, "06 Agenda do dia (RNF03)"], "isController": false}, {"data": [0.6498100664767331, 500, 1500, "05 Horários livres (RNF03)"], "isController": false}, {"data": [0.17875, 500, 1500, "01 Login"], "isController": false}, {"data": [0.7151489492725733, 500, 1500, "03 Notificações não lidas"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 64904, 7693, 11.852890422778257, 2005.5230340194973, 4, 30066, 421.0, 6759.30000000001, 30002.0, 30004.0, 72.23466248792454, 98.26765853536554, 30.54471488438993], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02 Painel inicial", 13143, 1537, 11.694438103933653, 2493.4527885566476, 5, 30065, 549.0, 4625.800000000001, 16946.39999999999, 30004.0, 14.680323474220357, 48.56150210164697, 6.0075686429804085], "isController": false}, {"data": ["04 Médicos ativos", 12864, 1490, 11.582711442786069, 1561.9261504975148, 4, 30049, 234.0, 1614.0, 6958.0, 30003.0, 14.436689661673753, 19.619840204199928, 5.919091246213792], "isController": false}, {"data": ["06 Agenda do dia (RNF03)", 12470, 1299, 10.417000801924619, 1556.042902967115, 4, 30020, 260.5, 1849.8999999999996, 6514.899999999998, 30003.0, 14.052540951831451, 19.325144716098105, 6.049882954772117], "isController": false}, {"data": ["05 Horários livres (RNF03)", 12636, 1539, 12.179487179487179, 1630.2853751187074, 6, 30022, 317.0, 2254.600000000002, 6701.749999999998, 30003.0, 14.215322308471144, 5.054712328791203, 6.538152403954326], "isController": false}, {"data": ["01 Login", 800, 269, 33.625, 16658.2725, 82, 30014, 17269.0, 30003.0, 30004.0, 30007.0, 1.23108741951766, 1.887690419408401, 0.21871788833498504], "isController": false}, {"data": ["03 Notificações não lidas", 12991, 1559, 12.000615810946039, 1845.2497883149827, 4, 30066, 235.0, 2157.800000000001, 12728.99999999999, 30003.0, 14.544676934858522, 5.002097625098105, 6.12387090451634], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3000 failed to respond", 107, 1.390874821266086, 0.1648588684826821], "isController": false}, {"data": ["401/Unauthorized", 5634, 73.23540881320682, 8.680512757303093], "isController": false}, {"data": ["404/Not Found", 186, 2.4177823995840373, 0.2865770984839147], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 1766, 22.955933965943064, 2.7209416985085664], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 64904, 7693, "401/Unauthorized", 5634, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 1766, "404/Not Found", 186, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3000 failed to respond", 107, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["02 Painel inicial", 13143, 1537, "401/Unauthorized", 1089, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 418, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3000 failed to respond", 30, "", "", "", ""], "isController": false}, {"data": ["04 Médicos ativos", 12864, 1490, "401/Unauthorized", 1206, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 258, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3000 failed to respond", 26, "", "", "", ""], "isController": false}, {"data": ["06 Agenda do dia (RNF03)", 12470, 1299, "401/Unauthorized", 1052, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 231, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3000 failed to respond", 16, "", "", "", ""], "isController": false}, {"data": ["05 Horários livres (RNF03)", 12636, 1539, "401/Unauthorized", 1094, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 240, "404/Not Found", 186, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3000 failed to respond", 19, "", ""], "isController": false}, {"data": ["01 Login", 800, 269, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 269, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["03 Notificações não lidas", 12991, 1559, "401/Unauthorized", 1193, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 350, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3000 failed to respond", 16, "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
