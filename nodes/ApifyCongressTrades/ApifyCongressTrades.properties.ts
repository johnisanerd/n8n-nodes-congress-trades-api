import { IExecuteFunctions, INodeProperties } from 'n8n-workflow';

/**
 * Build the Apify Actor input from node parameters.
 * Only the real Actor inputs are sent; the Output / Fields parameters shape the
 * data we return, they are not part of the Actor input. Optional fields are only
 * sent when the user provides a value so the Actor keeps its own defaults.
 */
export function buildActorInput(
	context: IExecuteFunctions,
	itemIndex: number,
	defaultInput: Record<string, any>,
): Record<string, any> {
	const input: Record<string, any> = {
		...defaultInput,
		Max_Results: context.getNodeParameter('Max_Results', itemIndex),
	};

	const firstName = context.getNodeParameter('First_Name', itemIndex, '') as string;
	const lastName = context.getNodeParameter('Last_Name', itemIndex, '') as string;
	const ticker = context.getNodeParameter('Stock_Symbol', itemIndex, '') as string;
	const startDate = context.getNodeParameter('Start_Date', itemIndex, '') as string;
	const endDate = context.getNodeParameter('End_Date', itemIndex, '') as string;
	const dateReported = context.getNodeParameter('Date_Reported', itemIndex, '') as string;

	if (firstName) input.First_Name = firstName;
	if (lastName) input.Last_Name = lastName;
	if (ticker) input.Stock_Symbol = ticker;
	if (startDate) input.Start_Date = startDate;
	if (endDate) input.End_Date = endDate;
	if (dateReported) input.Date_Reported = dateReported;

	return input;
}

const resourceProperties: INodeProperties[] = [
	{
		displayName: 'Resource',
		name: 'resource',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'Trade',
				value: 'trade',
			},
		],
		default: 'trade',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['trade'],
			},
		},
		options: [
			{
				name: 'Search',
				value: 'search',
				action: 'Search disclosed trades',
				description: 'Search disclosed trades and return one item per transaction',
			},
		],
		default: 'search',
	},
];

const actorProperties: INodeProperties[] = [
	{
		displayName: 'First Name',
		name: 'First_Name',
		type: 'string',
		default: '',
		placeholder: 'e.g. Nancy',
		description: 'Filter by the member first name. Optional.',
		displayOptions: { show: { resource: ['trade'], operation: ['search'] } },
	},
	{
		displayName: 'Last Name',
		name: 'Last_Name',
		type: 'string',
		default: '',
		placeholder: 'e.g. Pelosi',
		description: 'Filter by the member last name. Optional.',
		displayOptions: { show: { resource: ['trade'], operation: ['search'] } },
	},
	{
		displayName: 'Stock Symbol',
		name: 'Stock_Symbol',
		type: 'string',
		default: '',
		placeholder: 'e.g. NVDA',
		description: 'Filter by the traded ticker symbol. Optional.',
		displayOptions: { show: { resource: ['trade'], operation: ['search'] } },
	},
	{
		displayName: 'Start Date',
		name: 'Start_Date',
		type: 'string',
		default: '',
		placeholder: 'YYYY-MM-DD',
		description: 'Only include trades on or after this date. Optional.',
		displayOptions: { show: { resource: ['trade'], operation: ['search'] } },
	},
	{
		displayName: 'End Date',
		name: 'End_Date',
		type: 'string',
		default: '',
		placeholder: 'YYYY-MM-DD',
		description: 'Only include trades on or before this date. Optional.',
		displayOptions: { show: { resource: ['trade'], operation: ['search'] } },
	},
	{
		displayName: 'Date Reported',
		name: 'Date_Reported',
		type: 'string',
		default: '',
		placeholder: 'YYYY-MM-DD',
		description: 'Filter by the date the disclosure was reported. Optional.',
		displayOptions: { show: { resource: ['trade'], operation: ['search'] } },
	},
	{
		displayName: 'Maximum Results',
		name: 'Max_Results',
		type: 'number',
		default: 100,
		typeOptions: { minValue: 1 },
		description: 'How many transactions to return',
		displayOptions: { show: { resource: ['trade'], operation: ['search'] } },
	},
];

const outputProperties: INodeProperties[] = [
	{
		displayName: 'Output',
		name: 'output',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['trade'], operation: ['search'] } },
		options: [
			{
				name: 'Raw',
				value: 'raw',
				description: 'Return every field the API produces for each transaction',
			},
			{
				name: 'Selected Fields',
				value: 'selected',
				description: 'Choose exactly which fields to return',
			},
			{
				name: 'Simplified',
				value: 'simplified',
				description: 'Return a compact set of the most useful transaction fields',
			},
		],
		default: 'simplified',
		description: 'How much data to return for each transaction',
	},
	{
		displayName: 'Fields to Include',
		name: 'fields',
		type: 'multiOptions',
		displayOptions: {
			show: { resource: ['trade'], operation: ['search'], output: ['selected'] },
		},
		options: [
			{ name: 'Amount Range', value: 'Amount_Range' },
			{ name: 'Asset', value: 'Asset' },
			{ name: 'Asset Type Code', value: 'Asset_Type_Code' },
			{ name: 'Capital Gains Over 200', value: 'Capital_Gains_Over_200' },
			{ name: 'Created At', value: 'created_at' },
			{ name: 'Date', value: 'Date' },
			{ name: 'Details', value: 'Details' },
			{ name: 'Doc ID', value: 'DocID' },
			{ name: 'Filing ID', value: 'Filing_ID' },
			{ name: 'First Name', value: 'First_Name' },
			{ name: 'House', value: 'House' },
			{ name: 'ID', value: 'id' },
			{ name: 'Last Name', value: 'Last_Name' },
			{ name: 'Notification Date', value: 'Notification_Date' },
			{ name: 'Owner', value: 'Owner' },
			{ name: 'PDF Quality', value: 'PDF_Quality' },
			{ name: 'State District', value: 'State_District' },
			{ name: 'Ticker', value: 'Ticker' },
			{ name: 'Transaction Type', value: 'Transaction_Type' },
			{ name: 'Year', value: 'Year' },
		],
		default: ['First_Name', 'Last_Name', 'Ticker', 'Transaction_Type', 'Amount_Range', 'Date'],
		description: 'Which fields to return when Output is set to Selected Fields',
	},
];

const authenticationProperties: INodeProperties[] = [
	{
		displayName: 'Authentication',
		name: 'authentication',
		type: 'options',
		options: [
			{
				name: 'API Key',
				value: 'apifyApi',
			},
			{
				name: 'OAuth2',
				value: 'apifyOAuth2Api',
			},
		],
		default: 'apifyApi',
		description: 'Choose which authentication method to use',
	},
];

export const properties: INodeProperties[] = [
	...resourceProperties,
	...actorProperties,
	...outputProperties,
	...authenticationProperties,
];
