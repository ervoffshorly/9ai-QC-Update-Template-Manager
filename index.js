const AWS = require('aws-sdk');

const db = new AWS.DynamoDB.DocumentClient({
  apiVersion: '2012-08-10',
  region: 'eu-west-1',
});

const TABLE_NAME = 'Datasets';

const newHeaderTemplate = {
  filename: 'qc_template.csv',
  headers: [
    {
      'Target Column': 'Purchase Order',
      'Data Type': 'Text',
      Required: true,
      Description:
        'The customer’s purchase order identifier provided with the sale, used to link this shipment or line item back to the originating sales order for invoicing, fulfillment, reconciliation and claims. Also known as PO or Purchase Order Number; stored as free‑text (alphanumeric) to match ERP/retailer references and verify product, quantity and delivery instructions This should NOT be populated with the Consignment Number  .',
    },
    {
      'Target Column': 'Customer',
      'Data Type': 'Text',
      Required: true,
      Description:
        'The name of the purchasing customer or consignee receiving the shipment (e.g., retailer, distributor, importer, or end buyer). Used to link shipments to purchase orders and invoices, drive delivery routing and customer-specific handling/temperature instructions, and support traceability and customer-level reporting.',
    },
    {
      'Target Column': 'Container Number',
      'Data Type': 'Text',
      Required: true,
      Description:
        'The name of the purchasing customer or consignee receiving the shipment (e.g., retailer, distributor, importer, or end buyer). Used to link shipments to purchase orders and invoices, drive delivery routing and customer-specific handling/temperature instructions, and support traceability and customer-level reporting.',
    },
    {
      'Target Column': 'Produce',
      'Data Type': 'Text',
      Required: true,
      Description:
        'Type of produce. If the product indicates it is a citrus fruit (e.g., orange, lemon, mandarin, grapefruit, etc.), enter “Citrus” in the Produce column. If the product indicates it is a melon, enter “Melon”. If the product does not clearly indicate either citrus or melon, default to “Melon”.',
    },
    {
      'Target Column': 'Date of Report',
      'Data Type': 'Date',
      Required: true,
      Description:
        'Date of report. Date format is: YYYY-MM-DD. Business rule: This field should be empty and not extracted from the document.',
    },
    {
      'Target Column': 'Country of Origin',
      'Data Type': 'Text',
      Required: true,
      Description:
        'Country where produce originated in the standard 2-letter country ISO code is called ISO 3166-1 alpha-2 followed by a dash and the complete country name. For example: "GB - United Kingdom of Great Britain and Northern Ireland", "ES - Spain"',
    },
    {
      'Target Column': 'Port of Departure',
      'Data Type': 'Text',
      Required: false,
      Description:
        'The seaport, airport, or terminal where the shipment or container was loaded for export — the physical origin point of the shipment. Used for routing, carrier bookings, customs/export documentation, transit time and ETA calculations, and linking vessel/port movement and temperature‑monitoring start records for end‑to‑end traceability; also known as Port of Loading or Load Port.',
    },
    {
      'Target Column': 'Port of Entry',
      'Data Type': 'Text',
      Required: true,
      Description:
        "Port or crossing point where the shipment departed from. For sea freight, use the port name (e.g., 'Valencia', 'Algeciras'). For road transport, this field may not be explicitly stated in the document and can be left empty if unknown.",
    },
    {
      'Target Column': 'Vessel',
      'Data Type': 'Text',
      Required: false,
      Description:
        'The name of the ocean vessel (ship) that carried the containerized shipment, as shown on the bill of lading and shipping manifest. Used to reconcile shipments with carrier schedules and voyage information for ETA/port handling, customs clearance, cold‑chain monitoring and matching to bills of lading or tracking records; also referenced as Vessel Name or Ship Name.',
    },
    {
      'Target Column': 'Vehicle Number',
      'Data Type': 'Text',
      Required: false,
      Description:
        "The truck or vehicle registration/plate number used for road transport. This is typically labeled 'TRUCK', 'Matrícula', or 'Vehicle'. Do NOT include container numbers, vessel names, or trailer plate numbers — only the primary truck/vehicle identifier. This should only be populated when a product entry is 'Citrus'. If product entry is 'Melon', this field should be empty",
    },
    {
      'Target Column': 'Product Description',
      'Data Type': 'Text',
      Required: true,
      Description:
        'The full textual name of the shipped item as recorded on the manifest, typically including commodity, variety, brand, grade, pack type and size (for example “Navel Orange — 88/4 kg carton, Organic, Grade A”). Used to identify and match SKUs for order fulfillment, picking/labeling, customs and invoicing, and to link shipments to inventory, purchase orders, traceability records and product-specific handling or temperature requirements. Use this field as a unique identifier - one extracted row per product description',
    },
    {
      'Target Column': 'Variety',
      'Data Type': 'Text',
      Required: false,
      Description:
        'The specific cultivar or subtype of the perishable product recorded on the order/manifest (e.g., "Hass" for avocados, "Navel" for oranges). Used to match product specifications across orders, set storage/temperature and handling rules, apply packaging/labeling requirements, and support traceability and customer preferences — also known as Cultivar or Type.',
    },
    {
      'Target Column': 'Brand',
      'Data Type': 'Text',
      Required: false,
      Description:
        'The commercial brand name under which the product is marketed and shipped (for example grower, packer, or retailer label). Used to group and filter orders, apply brand‑specific packaging/labeling and handling rules, reconcile invoices and customer contracts, and support traceability and quality control; also known as "Marca" or Brand Name.',
    },
    {
      'Target Column': 'Pack Count',
      'Data Type': 'Number',
      Required: false,
      Description:
        "Number of packs. This should only be populated when a product entry is 'Citrus'. If product entry is 'Melon', this field should be empty.",
    },
    {
      'Target Column': 'Pack Weight',
      'Data Type': 'Number',
      Required: false,
      Description:
        "Weight per pack. This should only be populated when a product entry is 'Citrus'. If product entry is 'Melon', this field should be empty.",
    },
    {
      'Target Column': 'Box Weight',
      'Data Type': 'Number',
      Required: false,
      Description:
        'The recorded weight of an individual shipping box (product plus any internal packaging) as shown on the packing list. Stored as text and often includes unit labels (kg or lb); used for pallet/trailer weight calculations, freight billing and load-planning — parse and convert to a numeric value with consistent units before aggregating by box count.',
    },
    {
      'Target Column': 'Temptale',
      'Data Type': 'Number',
      Required: false,
      Description:
        'The identifier (serial number or device name) of the Temptale temperature logger attached to the shipment, pallet, or container. Used to link recorded temperature time‑series and alerts to this shipment for cold‑chain monitoring, compliance, traceability, and investigation of temperature excursions.',
    },
    {
      'Target Column': 'Cod. Pallet',
      'Data Type': 'Text',
      Required: true,
      Description:
        'A unique alphanumeric identifier assigned to each physical pallet used to consolidate and ship product. Also known as Pallet Code; used to track pallet-level movements, link temperature logger and traceability data, reconcile counts/weights, and associate pallets with purchase orders, containers and final customers during cold‑chain order fulfillment.',
    },
    {
      'Target Column': 'Trace',
      'Data Type': 'Text',
      Required: true,
      Description:
        'The traceability code or reference for the product batch, pallet, or shipment used to link this record to trace/track systems. It is used to connect temperature sensor logs, pallet and lot records, and packhouse or pallet IDs to purchase orders and customers for recalls, quality investigations, and chain‑of‑custody tracking. Do NOT use GlobalG.A.P. CoC certification numbers, lot numbers, invoice numbers, or reference numbers — those are certification identifiers, not traceability codes. Do NOT populate with lot number (e.g. 03518775-806).',
    },
    {
      'Target Column': 'Plu',
      'Data Type': 'Text',
      Required: false,
      Description:
        'The product’s PLU code — the price‑look‑up or product identifier (numeric or alphanumeric) used to specify the produce variety, size and/or packaging configuration for this shipment. It is used to map shipment lines to the product master for pricing, labeling, temperature profiles, palletization and traceability, and to match items to purchase orders or retailer PLU standards.',
    },
    {
      'Target Column': 'Promo Label',
      'Data Type': 'Text',
      Required: false,
      Description:
        'The promotional label or campaign identifier assigned to the shipment line, captured as free text (for example, "Summer Promo 20%," "B2B Promo Pack," or "Buy One Get One"). Used to drive packaging and label printing, apply promotional pricing or inventory segregation, and to reconcile shipments with marketing campaigns and retailer requirements. This field is a boolean (Yes/No)  to indicate whether promo label is present (Yes/No)',
    },
    {
      'Target Column': 'Final Customer',
      'Data Type': 'Text',
      Required: false,
      Description:
        'The name of the ultimate recipient or buying party for the shipment — the retailer, distributor, or end customer who will receive and take ownership of the goods. Used to route deliveries, match shipments to purchase orders and customer accounts, support invoicing and customs documentation, and distinguish the final consignee from intermediaries like freight forwarders or consolidators.',
    },
    {
      'Target Column': 'Caliber',
      'Data Type': 'Text',
      Required: false,
      Description: 'Caliber/size classification',
    },
    {
      'Target Column': 'Count',
      'Data Type': 'Number',
      Required: true,
      Description:
        "Total number of individual produce units (pieces/fruits) in the shipment for a row entry. Do NOT use the number of boxes, cartons, or pallets — those belong to the 'Cartons' and 'Pallets' fields",
    },
    {
      'Target Column': 'Cartons',
      'Data Type': 'Number',
      Required: false,
      Description:
        'The number of cartons associated with this shipment line or container, recorded as free‑text so it may be a simple numeric count, a range (e.g., "5-7"), or a list of carton IDs/codes rather than a strict integer. Used to reconcile ordered vs. shipped cartons, calculate total pieces or weight when combined with units‑per‑carton or carton weight, and for palletization, billing and traceability — parse/clean the field before any numeric aggregation.',
    },
    {
      'Target Column': 'Pallets',
      'Data Type': 'Number',
      Required: true,
      Description:
        'The Pallets column contains the pallet-level identifier(s) or counts associated with the order or shipment, stored as free-text (e.g., "5", "P12345", or "P12345,P12346"). Business users use this field to reconcile physical pallet counts, drive loading/handling and staging instructions, and link pallet-level traceability and temperature-monitoring records to purchase orders and deliveries.',
    },
    {
      'Target Column': 'Net Weight',
      'Data Type': 'Number',
      Required: false,
      Description:
        'The net weight of the products in kilograms, excluding packaging or containers. Although stored as text, this value represents the product-only mass used for billing, inventory reconciliation, freight and pallet weight calculations — parse and normalize to numeric (and consistent unit notation) before any aggregation or rate computations.',
    },
    {
      'Target Column': 'Gross Weight',
      'Data Type': 'Number',
      Required: false,
      Description:
        'The total weight of products including all packaging, pallets and any stuffing, typically recorded in kilograms (i.e., gross shipment weight). Used for freight billing, load planning, customs declarations and compliance — values are stored as text and may include unit labels or formatting that should be normalized before numeric calculations. Also known as Peso Bruto.',
    },
  ],
};

function chunkArray(arr, size) {
  const chunks = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

async function getItems() {
  let items = [];
  let ExclusiveStartKey;

  do {
    const queryParam = {
      TableName: TABLE_NAME,
      KeyConditionExpression: '#PK = :PK',
      FilterExpression: 'begins_with(#typeOperator, :typeOperator)',
      ExpressionAttributeNames: {
        '#PK': 'PK',
        '#typeOperator': 'typeOperator',
      },
      ExpressionAttributeValues: {
        ':PK': 'TRANSFORM_PROJECT',
        ':typeOperator': 'TRANSFORM_PROJECT#QC',
      },
      ExclusiveStartKey,
    };

    const data = await db.query(queryParam).promise();
    items = items.concat(data.Items || []);
    ExclusiveStartKey = data.LastEvaluatedKey;
  } while (ExclusiveStartKey);

  return items;
}

(async () => {
  try {
    console.log('Fetching data from DynamoDB');

    const items = await getItems();

    if (items.length === 0) {
      console.log('No items found');
      return;
    }

    console.log(`Fetched ${items.length} items from DynamoDB`);

    const transactItems = items.map((item) => ({
      Update: {
        TableName: TABLE_NAME,
        Key: {
          PK: item.PK,
          SK: item.SK,
        },
        UpdateExpression: 'SET #header_template = :header_template',
        ExpressionAttributeNames: {
          '#header_template': 'header_template',
        },
        ExpressionAttributeValues: {
          ':header_template': newHeaderTemplate,
        },
      },
    }));

    const chunks = chunkArray(transactItems, 25);

    console.log(
      `Prepared ${transactItems.length} updates in ${chunks.length} transaction batch(es)`,
    );

    for (let i = 0; i < chunks.length; i++) {
      console.log(`Batch ${i + 1}: would update ${chunks[i].length} items`);
    }

    // UNCOMMENT TO EXECUTE
    // for (let i = 0; i < chunks.length; i++) {
    //   await db.transactWrite({ TransactItems: chunks[i] }).promise();
    //   console.log(`Batch ${i + 1}/${chunks.length} updated successfully`);
    // }

    console.log('Data updated successfully in DynamoDB');
  } catch (error) {
    console.error('Error fetching data from DynamoDB:', error);
  }
})();
