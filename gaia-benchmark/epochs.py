"""Read the public epoch photometry response used by seed_queue."""
import base64
import io
import struct
import xml.etree.ElementTree as ET
import zipfile

ENDPOINT = "https://gea.esac.esa.int/data-server/data"
PARAMETERS = dict(RELEASE="Gaia DR4",
                  RETRIEVAL_TYPE="EPOCH_PHOTOMETRY", DATA_STRUCTURE="DATAMODEL_GAIA",
                  FORMAT="votable", VALID_DATA="false", USE_ZIP_ALWAYS="true")


def decode_epochs(blob, member="EPOCH_PHOTOMETRY_DATAMODEL_GAIA.xml"):
    """Decode the BINARY2 field layouts published in this product's VOTable header."""
    with zipfile.ZipFile(io.BytesIO(blob)) as archive:
        xml = archive.read(member)
    root = ET.fromstring(xml)
    if any(n.get("value") == "ERROR" for n in root.findall(".//{*}INFO")):
        raise ValueError("Archive returned an error")
    table = root.find(".//{*}TABLE")
    fields = table.findall("{*}FIELD")
    stream = table.find("{*}DATA/{*}BINARY2/{*}STREAM")
    assert stream.get("encoding") == "base64"
    data = io.BytesIO(base64.b64decode(stream.text))
    codes = {"long":"q", "int":"i", "float":"f", "double":"d", "short":"h"}
    while flags := data.read((len(fields) + 7) // 8):
        row = {}
        for i, field in enumerate(fields):
            fmt = struct.Struct(">" + codes[field.get("datatype")])
            if field.get("arraysize") == "*":
                count, = struct.unpack(">i", data.read(4))
                if count < 0 or len(data.read(count * fmt.size)) != count * fmt.size:
                    raise ValueError("Invalid variable-length field")
                continue
            assert field.get("arraysize") is None
            value, = fmt.unpack(data.read(fmt.size))
            row[field.get("name")] = None if flags[i//8] & (128 >> (i%8)) else value
        yield row
