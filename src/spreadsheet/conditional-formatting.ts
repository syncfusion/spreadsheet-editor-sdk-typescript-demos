import { loadCultureFiles } from '../common/culture-loader';
import { Spreadsheet, getFormatFromType } from '@syncfusion/ej2-spreadsheet';
import * as dataSource from './conditional-formatting-data.json';

/**
 * Conditional Formatting
 */
// custom code start
/* tslint:disable:max-func-body-length */
// custom code end
(window as any).default = (): void => {
    loadCultureFiles();
    let currencyFormat: string = '$#,##0.00';
    //Initialize Spreadsheet component.
    let spreadsheet: Spreadsheet = new Spreadsheet({
        sheets: [{
            rows: [{
                height: 30,
                cells: [{
                    index: 1,
                    value: 'Inventory List',
                }]
            },
            {
                index: 19,
                cells: [{ index: 5, value: 'Total Purchase Price' }]
            },
            {
                index: 20,
                cells: [{ index: 5, value: 'Total Selling Price' }]
            },
            {
                index: 21,
                cells: [{ index: 5, value: 'Total Profits in 2019' }]
            },
            {
                index: 22,
                cells: [{ index: 5, value: 'Total Profits in 2020' }]
            }],
            ranges: [{
                dataSource: (dataSource as any).conditionalFormatting,
                startCell: 'A2'
                },
            ],
            name: 'Inventory List',
            conditionalFormats: [
                { type: 'GYRColorScale', range: 'C3:C18' },
                { type: 'LessThan', cFColor: 'RedFT', value: '8-8-2019', range: 'G3:G18' }
            ],
            columns: [{
                width: 100
            },
            {
                width: 158
            },
            {
                width: 72
            },
            {
                width: 113
            },
            {
                width: 113
            },
            {
                width: 77
            },
            {
                width: 97
            },
            {
                width: 73
            }]
        },  ],
        openUrl: 'https://document.syncfusion.com/web-services/spreadsheet-editor/api/spreadsheet/open',
        saveUrl: 'https://document.syncfusion.com/web-services/spreadsheet-editor/api/spreadsheet/save',
        created: () => {
            spreadsheet.merge('A1:H1');
            spreadsheet.cellFormat({ fontWeight: 'bold', textAlign: 'center' }, 'A2:H2');
            spreadsheet.cellFormat({ fontWeight: 'bold', textAlign: 'center', verticalAlign: 'middle', fontSize: '13pt' }, 'A1:H1');
            spreadsheet.numberFormat(currencyFormat, 'D3:D18');
            spreadsheet.numberFormat(currencyFormat, 'E3:E18');
            spreadsheet.numberFormat(currencyFormat, 'F3:F18');
            spreadsheet.numberFormat('m/d/yyyy', 'G3:G18');
            spreadsheet.conditionalFormat({ type: 'BlueDataBar', range: 'D3:D18' });
            spreadsheet.conditionalFormat({ type: 'GreenDataBar', range: 'E3:E18' });
            spreadsheet.conditionalFormat({ type: 'ThreeStars', range: 'H3:H18' });
            spreadsheet.conditionalFormat({ type: 'Top10Items', value: '1',
             format: { style: { color: '#ffffff', backgroundColor: '#009999', fontWeight: 'bold'}}, range: 'F3:F18' });
            spreadsheet.conditionalFormat({ type: 'Bottom10Items', value: '1',
             format: { style: { color: '#ffffff', backgroundColor: '#c68d53', fontWeight: 'bold'}}, range: 'F3:F18' });
            spreadsheet.conditionalFormat({ type: 'Formula', value: '=H3>=4.5', cFColor: 'GreenFT', range: 'H3:H18' });
            // Text overflow
            spreadsheet.cellFormat({ fontWeight: 'bold' }, 'F20:H23');
            spreadsheet.updateCell({ formula: '=SUM(D3:D18)' }, 'H20');
            spreadsheet.updateCell({ formula: '=SUM(E3:E18)' }, 'H21');
            spreadsheet.updateCell({ formula: '=SUMIFS(F3:F18,G3:G18,">="&DATE(2019,1,1),G3:G18,"<"&DATE(2020,1,1))' }, 'H22');
            spreadsheet.updateCell({ formula: '=SUMIFS(F3:F18,G3:G18,">="&DATE(2020,1,1),G3:G18,"<"&DATE(2021,1,1))' }, 'H23');
            spreadsheet.numberFormat('$#,##0.00', 'H20:H23');
        }
    });
    //Render initialized Spreadsheet component
    spreadsheet.appendTo('#spreadsheet');
};
// custom code start
/* tslint:enable:max-func-body-length */
// custom code end
