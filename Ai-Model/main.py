import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import joblib
import random

class Train:
    def __init__(self):
        self.model=RandomForestClassifier()

    def dummy_data(self):
        df=pd.read_csv('accident_dataset.csv')
        return df

    def generate_data(self):
        speed_before = random.randint(0, 100)
        speed_after = random.randint(0, speed_before)
        impact = random.uniform(0, 10)
        jerk = random.uniform(0, 10)
        time_to_stop = random.uniform(0.5, 6)
        location_type = random.choice([0, 1])  # 0 = city, 1 = highway

        accident = 1 if (speed_before > 40 and impact > 6 ) or(jerk>7 and time_to_stop < 2) else 0

        return [
        speed_before,
        speed_after,
        impact,
        jerk,
        time_to_stop,
        location_type,
        accident
        ]

    def generate_dataset(self,n=200):
        data = [self.generate_data() for _ in range(n)]
    
        df = pd.DataFrame(data, columns=[
        "speed_before",
        "speed_after",
        "impact",
        "jerk",
        "time_to_stop",
        "location_type",
        "accident"
    ])
    
        return df

    def combine_data(self):
        csv_df = self.dummy_data()
        gen_df = self.generate_dataset(1000)

        final_df = pd.concat([csv_df, gen_df], ignore_index=True)
        return final_df
    
    def training(self,df):
        X=df.drop('accident',axis=1)
        y=df['accident']

        self.model.fit(X,y)
        return self.model   

    def save_and_load(self,model):
        joblib.dump(model,'trainnedmodel.pkl')


train=Train()
#df=train.dummy_data()
df=train.combine_data()
model=train.training(df)
train.save_and_load(model)
print('model trainied succesfully')

    