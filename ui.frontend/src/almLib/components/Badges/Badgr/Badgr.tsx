import { useState } from "react";
import styles from "./Badgr.module.css";
import {
  ActionButton,
  Content,
  Dialog,
  DialogTrigger,
  Heading,
  lightTheme,
  Provider,
  Button,
  Picker,
  Item,
} from "@adobe/react-spectrum";

const Badgr = (props: any) => {
  const [instance, setInstance] = useState("");

  return (
    <Provider theme={lightTheme}>
      <DialogTrigger isDismissable>
        <ActionButton UNSAFE_className={styles.badgr}>
          Configure Badgr
        </ActionButton>
        {(close) => (
          <div className={styles.dialog}>
            <Dialog
              UNSAFE_className={styles.dialogBox}
              onDismiss={() => {
                close();
                setInstance("");
              }}
            >
              <Heading>
                <h3>Configure Badgr</h3>
              </Heading>
              <Content>
                <div className={styles.badgrBody}>
                  <div className={styles.row}>
                    <div className={styles.left}>Status</div>
                    <div className={styles.statusText}>Not connected</div>
                  </div>
                  <div className={styles.row}>
                    <div className={styles.left}>Select Instance</div>
                    <Picker
                      UNSAFE_className={styles.picker}
                      placeholder="Select Instance"
                      onSelectionChange={(key) => {
                        setInstance(JSON.stringify(key));
                      }}
                    >
                      <Item key="us">US Region</Item>
                      <Item key="europe">European Region</Item>
                      <Item key="canada">Canada Region</Item>
                      <Item key="australia">Australian Region</Item>
                    </Picker>
                    <Button
                      variant="accent"
                      UNSAFE_className={styles.btn}
                      isDisabled={!instance}
                      onPress={() => console.log("hii")}
                    >
                      Connect
                    </Button>
                  </div>
                  <div className={styles.row}>
                    <div className={styles.note}>
                      Note: This takes you to Badgr website for setting up
                      connection
                    </div>
                  </div>
                </div>
              </Content>
            </Dialog>
          </div>
        )}
      </DialogTrigger>
    </Provider>
  );
};

export default Badgr;
