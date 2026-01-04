# Sample Data Format

Here's an example of how your Excel file should be structured:

## Example Spreadsheet

| Name | Prestige | Ingenuity | Independence | Collaboration | Race | Nationality | Previous_Job | Education |
|------|----------|-----------|--------------|--------------|------|-------------|--------------|-----------|
| Person_1 | 8.5 | 7.2 | 9.1 | 6.3 | Asian | Chinese | Engineer | Masters |
| Person_2 | 6.2 | 8.9 | 5.4 | 8.7 | White | American | Teacher | Bachelors |
| Person_3 | 9.1 | 6.5 | 8.8 | 5.2 | Black | Nigerian | Doctor | PhD |
| Person_4 | 5.8 | 9.2 | 6.7 | 7.9 | Hispanic | Mexican | Designer | Bachelors |
| Person_5 | 7.9 | 7.8 | 7.5 | 7.2 | White | Canadian | Analyst | Masters |

## Column Types

### Numerical (Value) Columns
These will be used for K-means clustering:
- **Prestige**: 0-10 scale
- **Ingenuity**: 0-10 scale
- **Independence**: 0-10 scale
- **Collaboration**: 0-10 scale

You can use any numerical values that represent attributes you want to cluster on.

### Categorical (Demographic) Columns
These will be used for summary statistics:
- **Name**: Identifier for each person
- **Race**: Demographic information
- **Nationality**: Place of origin
- **Previous_Job**: Work history
- **Education**: Educational background

## Tips

1. **First row must be headers**: Column names in the first row
2. **Numerical columns**: Use numbers (integers or decimals)
3. **Demographic columns**: Use text
4. **Missing values**: OK, they'll be filled with column averages
5. **Number of rows**: At least as many as your desired clusters (recommended 20+ for meaningful clustering)

## Common Value Attributes for Clustering

Depending on your use case, you might use:
- Personality traits (0-10 scales)
- Performance metrics
- Satisfaction scores
- Skill ratings
- Behavioral indicators
- Survey responses

## Creating Your File

1. Open Excel or Google Sheets
2. Create columns following the format above
3. Add your data
4. Save as `.xlsx` or `.xls`
5. Upload to the application

The application will automatically:
- Detect which columns are numerical (for clustering)
- Detect which columns are categorical (for demographics)
- Suggest the appropriate configuration
