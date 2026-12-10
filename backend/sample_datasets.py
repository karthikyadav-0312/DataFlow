import pandas as pd
import numpy as np
import io

def generate_sample_datasets():
    np.random.seed(42)
    
    # 1. E-Commerce Sales & Profit Dataset
    n_ecommerce = 600
    regions = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Middle East']
    segments = ['Consumer', 'Corporate', 'Home Office', 'Small Business']
    categories = {
        'Technology': ['Laptops', 'Smartphones', 'Accessories', 'Monitors'],
        'Furniture': ['Chairs', 'Tables', 'Bookcases', 'Desks'],
        'Office Supplies': ['Storage', 'Paper', 'Binders', 'Art']
    }
    ship_modes = ['Standard Class', 'Second Class', 'First Class', 'Same Day']
    
    dates = pd.date_range(start='2025-01-01', periods=365, freq='D')
    
    records = []
    for i in range(n_ecommerce):
        cat = np.random.choice(list(categories.keys()))
        subcat = np.random.choice(categories[cat])
        base_price = {'Technology': 450, 'Furniture': 250, 'Office Supplies': 40}[cat]
        qty = int(np.random.randint(1, 9))
        discount = float(np.random.choice([0.0, 0.05, 0.1, 0.15, 0.2, 0.3]))
        sales = round(float(base_price * qty * (1 + np.random.uniform(-0.3, 0.8)) * (1 - discount)), 2)
        profit_margin = np.random.uniform(-0.15, 0.45) if discount < 0.2 else np.random.uniform(-0.35, 0.1)
        profit = round(float(sales * profit_margin), 2)
        
        # Introduce a few realistic missing values
        region = np.random.choice(regions) if np.random.rand() > 0.03 else None
        
        records.append({
            'Order_ID': f'ORD-{1000 + i}',
            'Order_Date': pd.to_datetime(np.random.choice(dates)).strftime('%Y-%m-%d'),
            'Customer_Segment': np.random.choice(segments),
            'Region': region,
            'Category': cat,
            'Sub_Category': subcat,
            'Sales': sales,
            'Quantity': qty,
            'Discount': discount,
            'Profit': profit,
            'Shipping_Mode': np.random.choice(ship_modes)
        })
    df_ecommerce = pd.DataFrame(records)
    
    # 2. SaaS Customer Retention & Churn Dataset
    n_saas = 500
    plans = ['Starter', 'Professional', 'Enterprise', 'Ultimate']
    saas_records = []
    for i in range(n_saas):
        plan = np.random.choice(plans, p=[0.4, 0.35, 0.18, 0.07])
        base_spend = {'Starter': 29, 'Professional': 99, 'Enterprise': 299, 'Ultimate': 799}[plan]
        spend = round(base_spend * (1 + np.random.uniform(-0.1, 0.3)), 2)
        logins = int(np.random.poisson(lam=22 if plan in ['Enterprise', 'Ultimate'] else 12))
        storage_gb = round(float(np.random.exponential(scale=15 if plan == 'Starter' else 60)), 1)
        tickets = int(np.random.poisson(lam=1.8))
        contract_months = int(np.random.choice([1, 12, 24], p=[0.5, 0.35, 0.15]))
        
        # Churn probability higher if logins low or tickets high
        churn_risk = 0.15 + (0.35 if logins < 8 else 0.0) + (0.25 if tickets > 4 else 0.0) - (0.1 if contract_months > 1 else 0.0)
        churned = 'Yes' if np.random.rand() < max(0.05, min(0.9, churn_risk)) else 'No'
        
        nps = np.random.choice([None, 6, 7, 8, 9, 10], p=[0.05, 0.1, 0.2, 0.3, 0.2, 0.15])
        saas_records.append({
            'Customer_ID': f'CUST-{5000 + i}',
            'Subscription_Plan': plan,
            'Monthly_Spend': spend,
            'Logins_Per_Month': logins,
            'Storage_Used_GB': storage_gb,
            'Support_Tickets': tickets,
            'Contract_Months': contract_months,
            'NPS_Rating': int(nps) if nps is not None else None,
            'Churned': churned
        })
    df_saas = pd.DataFrame(saas_records)

    # 3. Employee Performance & HR Dataset
    n_hr = 450
    departments = ['Engineering', 'Sales', 'Marketing', 'Product', 'Customer Support', 'Human Resources']
    hr_records = []
    for i in range(n_hr):
        dept = np.random.choice(departments)
        age = int(np.random.randint(22, 60))
        years_exp = max(0, int(age - 22 + np.random.randint(-3, 3)))
        base_sal = {'Engineering': 95000, 'Sales': 78000, 'Marketing': 72000, 'Product': 98000, 'Customer Support': 52000, 'Human Resources': 65000}[dept]
        salary = round(base_sal * (1 + (years_exp * 0.035)) * np.random.uniform(0.9, 1.15), -2)
        perf_score = round(float(np.random.normal(loc=3.8, scale=0.7)), 2)
        perf_score = max(1.0, min(5.0, perf_score))
        satisfaction = round(float(np.random.beta(a=5, b=2)), 2)
        hours_per_week = int(np.random.normal(loc=41, scale=5))
        left_company = 'Yes' if (satisfaction < 0.45 or (hours_per_week > 50 and satisfaction < 0.6)) else 'No'
        
        hr_records.append({
            'Employee_ID': f'EMP-{200 + i}',
            'Department': dept,
            'Age': age,
            'Years_Experience': years_exp,
            'Annual_Salary': salary,
            'Performance_Score': perf_score,
            'Satisfaction_Score': satisfaction,
            'Weekly_Hours': hours_per_week,
            'Promotion_Last_5Yrs': int(np.random.choice([0, 1], p=[0.82, 0.18])),
            'Left_Company': left_company
        })
    df_hr = pd.DataFrame(hr_records)

    samples = {
        'ecommerce': df_ecommerce,
        'saas': df_saas,
        'hr': df_hr
    }

    import os
    construction_path = os.path.join(os.path.dirname(__file__), 'data', 'construction_numeric_dataset.xlsx')
    if os.path.exists(construction_path):
        try:
            df_construction = pd.read_excel(construction_path)
            samples['construction'] = df_construction
        except Exception as e:
            print("Failed to load construction dataset:", e)

    return samples
