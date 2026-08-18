import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";

import "./styles/globals.css";

import {
  UserProvider,
} from "./context/UserContext";

import {
  PcProvider,
} from "./context/PcContext";

import {
  StationProvider,
} from "./context/StationContext";

import {
  StationSessionProvider,
} from "./context/StationSessionContext";

import {
  ShopProvider,
} from "./context/ShopContext";

import {
  ShopOrderProvider,
} from "./context/ShopOrderContext";

import {
  CouponProvider,
} from "./context/CouponContext";

import {
  WalkInSaleProvider,
} from "./context/WalkInSaleContext";

import {
  BookingProvider,
} from "./context/BookingContext";

import {
  ExpenseProvider,
} from "./context/ExpenseContext";

import {
  BudgetProvider,
} from "./context/BudgetContext";

ReactDOM.createRoot(
  document.getElementById(
    "root",
  )!,
).render(
  <React.StrictMode>
    <UserProvider>
      <PcProvider>
        <StationProvider>
          <StationSessionProvider>
            <ShopProvider>
              <ShopOrderProvider>
                <CouponProvider>
                  <WalkInSaleProvider>
                    <BookingProvider>
                      <ExpenseProvider>
                        <BudgetProvider>
                          <App />
                        </BudgetProvider>
                      </ExpenseProvider>
                    </BookingProvider>
                  </WalkInSaleProvider>
                </CouponProvider>
              </ShopOrderProvider>
            </ShopProvider>
          </StationSessionProvider>
        </StationProvider>
      </PcProvider>
    </UserProvider>
  </React.StrictMode>,
);